import Announcement from "../models/announcementModel.js";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// CREATE ANNOUNCEMENT (instructor)
// courseId is optional in the body - omit it to send to all of your students.
export const createAnnouncement = asyncWrapper(
  async (req, res) => {
    const { courseId, title, message } = req.body;

    if (courseId) {
      const course = await Course.findOne({
        _id: courseId,
        instructor: req.user._id,
      });
      if (!course) {
        throw new ApiError(404, "Course not found");
      }
    }

    const announcement = await Announcement.create({
      course: courseId || null,
      instructor: req.user._id,
      title,
      message,
    });

    res.status(201).json({
      success: true,
      message: "Announcement sent",
      announcement,
    });
  }
);


// GET MY ANNOUNCEMENTS (instructor)
export const getInstructorAnnouncements = asyncWrapper(
  async (req, res) => {
    const announcements = await Announcement.find({
      instructor: req.user._id,
    })
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements,
    });
  }
);


// GET ANNOUNCEMENTS FOR A STUDENT
// Includes announcements sent to all of an instructor's students (course: null)
// where the student is enrolled in at least one of that instructor's courses,
// plus announcements targeted at a specific course the student is enrolled in.
export const getMyAnnouncements = asyncWrapper(
  async (req, res) => {
    const enrollments = await Enrollment.find({
      student: req.user._id,
      status: "active",
    }).populate("course", "instructor");

    const courseIds = enrollments.map((e) => e.course?._id).filter(Boolean);
    const instructorIds = enrollments.map((e) => e.course?.instructor).filter(Boolean);

    const announcements = await Announcement.find({
      $or: [
        { course: { $in: courseIds } },
        { course: null, instructor: { $in: instructorIds } },
      ],
    })
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      announcements,
    });
  }
);
