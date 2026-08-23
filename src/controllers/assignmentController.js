import Assignment from "../models/assignmentModel.js";
import AssignmentSubmission from "../models/assignmentSubmissionModel.js";
import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// CREATE ASSIGNMENT (instructor)
export const createAssignment = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;
    const { title, description, dueDate, isPublished } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      throw new ApiError(404, "Course not found");
    }

    const assignment = await Assignment.create({
      course: courseId,
      title,
      description,
      dueDate,
      isPublished: isPublished || false,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Assignment created",
      assignment,
    });
  }
);


// UPDATE ASSIGNMENT (instructor)
export const updateAssignment = asyncWrapper(
  async (req, res) => {
    const { id } = req.params;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      throw new ApiError(404, "Assignment not found");
    }

    const { title, description, dueDate, isPublished } = req.body;

    if (title !== undefined) assignment.title = title;
    if (description !== undefined) assignment.description = description;
    if (dueDate !== undefined) assignment.dueDate = dueDate;
    if (isPublished !== undefined) assignment.isPublished = isPublished;

    await assignment.save();

    res.status(200).json({
      success: true,
      message: "Assignment updated",
      assignment,
    });
  }
);


// DELETE ASSIGNMENT (instructor)
export const deleteAssignment = asyncWrapper(
  async (req, res) => {
    const { id } = req.params;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      throw new ApiError(404, "Assignment not found");
    }

    await AssignmentSubmission.deleteMany({ assignment: id });
    await assignment.deleteOne();

    res.status(200).json({
      success: true,
      message: "Assignment deleted",
    });
  }
);


// GET ALL ASSIGNMENTS FOR INSTRUCTOR (across their courses)
// Includes submitted/graded counts per assignment for the table view.
export const getInstructorAssignments = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);

    const assignments = await Assignment.find({
      course: { $in: courseIds },
    })
      .populate("course", "title")
      .sort({ dueDate: 1 });

    const assignmentIds = assignments.map((a) => a._id);

    const submissions = await AssignmentSubmission.find({
      assignment: { $in: assignmentIds },
    });

    const countsByAssignment = {};
    submissions.forEach((s) => {
      const key = s.assignment.toString();
      if (!countsByAssignment[key]) {
        countsByAssignment[key] = { submitted: 0, graded: 0 };
      }
      if (s.status === "submitted") countsByAssignment[key].submitted += 1;
      if (s.status === "graded") countsByAssignment[key].graded += 1;
    });

    const enriched = assignments.map((a) => ({
      ...a.toObject(),
      submittedCount: countsByAssignment[a._id.toString()]?.submitted || 0,
      gradedCount: countsByAssignment[a._id.toString()]?.graded || 0,
    }));

    res.status(200).json({
      success: true,
      count: enriched.length,
      assignments: enriched,
    });
  }
);


// GET SUBMISSIONS FOR ONE ASSIGNMENT (instructor grading view)
export const getAssignmentSubmissions = asyncWrapper(
  async (req, res) => {
    const { id } = req.params;

    const submissions = await AssignmentSubmission.find({
      assignment: id,
    }).populate("student", "firstName lastName email");

    res.status(200).json({
      success: true,
      count: submissions.length,
      submissions,
    });
  }
);


// GRADE A SUBMISSION (instructor)
export const gradeSubmission = asyncWrapper(
  async (req, res) => {
    const { id } = req.params;
    const { grade, feedback } = req.body;

    const submission = await AssignmentSubmission.findById(id);
    if (!submission) {
      throw new ApiError(404, "Submission not found");
    }

    submission.grade = grade;
    submission.feedback = feedback;
    submission.status = "graded";

    await submission.save();

    res.status(200).json({
      success: true,
      message: "Submission graded",
      submission,
    });
  }
);


// SUBMIT ASSIGNMENT (student)
export const submitAssignment = asyncWrapper(
  async (req, res) => {
    const { id } = req.params;
    const { githubLink, fileUrl, notes } = req.body;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      throw new ApiError(404, "Assignment not found");
    }

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: assignment.course,
    });
    if (!enrollment) {
      throw new ApiError(403, "You are not enrolled in this course");
    }

    const submission = await AssignmentSubmission.findOneAndUpdate(
      { assignment: id, student: req.user._id },
      {
        githubLink,
        fileUrl,
        notes,
        status: "submitted",
        submittedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: "Assignment submitted",
      submission,
    });
  }
);


// GET MY ASSIGNMENTS (student, for a specific course)
export const getMyCourseAssignments = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;

    const assignments = await Assignment.find({
      course: courseId,
      isPublished: true,
    }).sort({
      dueDate: 1,
    });

    const submissions = await AssignmentSubmission.find({
      student: req.user._id,
      assignment: { $in: assignments.map((a) => a._id) },
    });

    const submissionByAssignment = {};
    submissions.forEach((s) => {
      submissionByAssignment[s.assignment.toString()] = s;
    });

    const enriched = assignments.map((a) => ({
      ...a.toObject(),
      mySubmission: submissionByAssignment[a._id.toString()] || null,
    }));

    res.status(200).json({
      success: true,
      assignments: enriched,
    });
  }
);
