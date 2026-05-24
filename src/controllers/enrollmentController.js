import Enrollment from "../models/enrollmentModel.js";

import Course from "../models/courseModel.js";

import ApiError from "../errorHandlers/ApiError.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";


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
              "fullName email",
          },
        });

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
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
        "fullName email"
      );

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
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