import Review from "../models/reviewModel.js";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// LEAVE A REVIEW (student, must be enrolled)
export const leaveReview = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;
    const { rating, comment } = req.body;

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: courseId,
    });

    if (!enrollment) {
      throw new ApiError(403, "You must be enrolled in this course to review it");
    }

    const review = await Review.findOneAndUpdate(
      { student: req.user._id, course: courseId },
      { rating, comment },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: "Review submitted",
      review,
    });
  }
);


// GET REVIEWS FOR INSTRUCTOR (across all their courses)
export const getInstructorReviews = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);

    const reviews = await Review.find({ course: { $in: courseIds } })
      .populate("student", "firstName lastName")
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews,
    });
  }
);


// GET REVIEWS FOR A SINGLE COURSE (public, e.g. shown on course details page)
export const getCourseReviews = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;

    const reviews = await Review.find({ course: courseId })
      .populate("student", "firstName lastName")
      .sort({ createdAt: -1 });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    res.status(200).json({
      success: true,
      count: reviews.length,
      averageRating: Math.round(averageRating * 10) / 10,
      reviews,
    });
  }
);
