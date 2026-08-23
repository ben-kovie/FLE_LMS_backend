import ProjectSubmission from "../models/projectSubmissionModel.js";

import Progress from "../models/progressModel.js";
import Course from "../models/courseModel.js";

import ApiError from "../errorHandlers/ApiError.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// SUBMIT PROJECT
export const submitProject =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const {
      githubLink,
      liveProjectLink,
      fileUrl,
      notes,
    } = req.body;

    const progress =
      await Progress.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (!progress) {
      throw new ApiError(
        400,
        "No course progress found"
      );
    }

    if (
      !progress.isCourseCompleted
    ) {
      throw new ApiError(
        400,
        "Complete all modules before project submission"
      );
    }

    const existingSubmission =
      await ProjectSubmission.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (existingSubmission) {
      throw new ApiError(
        400,
        "Project already submitted"
      );
    }

    const submission =
      await ProjectSubmission.create({
        student: req.user._id,
        course: courseId,
        githubLink,
        liveProjectLink,
        fileUrl,
        notes,
      });

    res.status(201).json({
      success: true,
      message:
        "Project submitted successfully",
      submission,
    });
  });


// GET MY SUBMISSION
export const getMySubmission =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const submission =
      await ProjectSubmission.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (!submission) {
      throw new ApiError(
        404,
        "Submission not found"
      );
    }

    res.status(200).json({
      success: true,
      submission,
    });
  });


// GET ALL SUBMISSIONS
// Instructors only see submissions for their own courses; admins see
// everything. Optional ?status=pending|approved|rejected filter.
export const getAllSubmissions =
  asyncWrapper(async (req, res) => {
    const filter = {};

    if (req.user.role === "instructor") {
      const courses = await Course.find({ instructor: req.user._id }).select("_id");
      filter.course = { $in: courses.map((c) => c._id) };
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const submissions =
      await ProjectSubmission.find(filter)
        .populate(
          "student",
          "firstName lastName email"
        )
        .populate(
          "course",
          "title"
        )
        .populate(
          "reviewedBy",
          "firstName lastName"
        )
        .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  });


// REVIEW SUBMISSION
export const reviewSubmission =
  asyncWrapper(async (req, res) => {
    const submission =
      await ProjectSubmission.findById(
        req.params.id
      );

    if (!submission) {
      throw new ApiError(
        404,
        "Submission not found"
      );
    }

    const { status, feedback } =
      req.body;

    submission.status = status;

    submission.feedback = feedback;

    submission.reviewedBy =
      req.user._id;

    submission.reviewedAt =
      new Date();

    await submission.save();

    res.status(200).json({
      success: true,
      message:
        "Submission reviewed",
      submission,
    });
  });