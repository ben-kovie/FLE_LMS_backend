import Course from "../models/courseModel.js";
import Lesson from "../models/lessonModel.js";
import Module from "../models/modulesModel.js";
import Enrollment from "../models/enrollmentModel.js";
import Review from "../models/reviewModel.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// GET INSTRUCTOR DASHBOARD STATS
export const getInstructorStats = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);

    const [totalStudents, modules, reviews] = await Promise.all([
      Enrollment.countDocuments({
        course: { $in: courseIds },
        status: { $in: ["active", "completed"] },
      }),
      Module.find({ course: { $in: courseIds } }),
      Review.find({ course: { $in: courseIds } }),
    ]);

    const moduleIds = modules.map((m) => m._id);
    const totalLessons = await Lesson.countDocuments({
      module: { $in: moduleIds },
    });

    const averageRating =
      reviews.length > 0
        ? Math.round(
            (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10
          ) / 10
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        myCourses: courses.length,
        totalStudents,
        totalLessons,
        averageRating,
      },
    });
  }
);
