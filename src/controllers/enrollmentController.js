import Enrollment from "../models/enrollmentModel.js";

import Course from "../models/courseModel.js";
import Progress from "../models/progressModel.js";

import ApiError from "../errorHandlers/ApiError.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";

import { recalculateProgress } from "../utils/progressUtils.js";


// ENROLL IN COURSE
export const enrollInCourse =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const course =
      await Course.findById(courseId);

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    if (!course.isPublished) {
      throw new ApiError(
        400,
        "Course is not published"
      );
    }

    const existingEnrollment =
      await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (existingEnrollment) {
      throw new ApiError(
        400,
        "Already enrolled"
      );
    }

    const enrollment =
      await Enrollment.create({
        student: req.user._id,
        course: courseId,
        amountPaid: course.price || 0,
      });

    course.enrolledStudents.push(
      req.user._id
    );

    await course.save();

    res.status(201).json({
      success: true,
      message:
        "Enrolled successfully",
      enrollment,
    });
  });


// GET MY ENROLLMENTS
export const getMyEnrollments =
  asyncWrapper(async (req, res) => {
    const enrollments =
      await Enrollment.find({
        student: req.user._id,
      })
        .populate({
          path: "course",
          populate: {
            path: "instructor",
            select:
              "firstName lastName email",
          },
        });

    const progressDocs = await Progress.find({
      student: req.user._id,
    });

    // Self-heal: recompute each course's progress from scratch so this
    // list (and the "Request Certificate" button, which depends on
    // reaching 100%) reflects an already-stuck/stale progress record
    // correctly, not just newly-recorded activity.
    await Promise.all(
      progressDocs.map((p) =>
        recalculateProgress(p, p.course).then(() => p.save())
      )
    );

    const progressByCourse = {};
    progressDocs.forEach((p) => {
      progressByCourse[p.course.toString()] = p;
    });

    const enrichedEnrollments = enrollments.map((enrollment) => {
      const progress = enrollment.course
        ? progressByCourse[enrollment.course._id.toString()]
        : null;

      return {
        ...enrollment.toObject(),
        progressPercentage: progress?.completionPercentage || 0,
        lastAccessedAt: progress?.updatedAt || enrollment.enrolledAt,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedEnrollments.length,
      enrollments: enrichedEnrollments,
    });
  });


// GET COURSE ENROLLMENTS
export const getCourseEnrollments =
  asyncWrapper(async (req, res) => {
    const enrollments =
      await Enrollment.find({
        course: req.params.courseId,
      }).populate(
        "student",
        "firstName lastName email"
      );

    const progressDocs = await Progress.find({
      course: req.params.courseId,
    });

    const progressByStudent = {};
    progressDocs.forEach((p) => {
      progressByStudent[p.student.toString()] = p;
    });

    const enrichedEnrollments = enrollments.map((enrollment) => {
      const progress = enrollment.student
        ? progressByStudent[enrollment.student._id.toString()]
        : null;

      return {
        ...enrollment.toObject(),
        progressPercentage: progress?.completionPercentage || 0,
        lastAccessedAt: progress?.updatedAt || enrollment.enrolledAt,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedEnrollments.length,
      enrollments: enrichedEnrollments,
    });
  });


// GET ALL STUDENTS ACROSS ALL OF THE INSTRUCTOR'S COURSES
export const getAllInstructorStudents =
  asyncWrapper(async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);
    const titleByCourse = {};
    courses.forEach((c) => {
      titleByCourse[c._id.toString()] = c.title;
    });

    const enrollments = await Enrollment.find({
      course: { $in: courseIds },
    }).populate("student", "firstName lastName email");

    const progressDocs = await Progress.find({
      course: { $in: courseIds },
    });

    const progressByKey = {};
    progressDocs.forEach((p) => {
      progressByKey[`${p.student.toString()}-${p.course.toString()}`] = p;
    });

    const enriched = enrollments
      .filter((e) => e.student)
      .map((e) => {
        const key = `${e.student._id.toString()}-${e.course.toString()}`;
        const progress = progressByKey[key];

        return {
          _id: e._id,
          student: e.student,
          courseId: e.course,
          courseTitle: titleByCourse[e.course.toString()],
          progressPercentage: progress?.completionPercentage || 0,
          lastAccessedAt: progress?.updatedAt || e.enrolledAt,
          status: e.status,
        };
      });

    res.status(200).json({
      success: true,
      count: enriched.length,
      students: enriched,
    });
  });


// CANCEL ENROLLMENT
export const cancelEnrollment =
  asyncWrapper(async (req, res) => {
    const enrollment =
      await Enrollment.findOne({
        student: req.user._id,
        course: req.params.courseId,
      });

    if (!enrollment) {
      throw new ApiError(
        404,
        "Enrollment not found"
      );
    }

    enrollment.status =
      "cancelled";

    await enrollment.save();

    res.status(200).json({
      success: true,
      message:
        "Enrollment cancelled",
    });
  });