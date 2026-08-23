import Enrollment from "../models/enrollmentModel.js";
import Lesson from "../models/lessonModel.js";
import Module from "../models/modulesModel.js";
import Quiz from "../models/quizModel.js";

import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


export const verifyEnrollment = asyncWrapper(
  async (req, res, next) => {
    // Allow admins and instructors to bypass enrollment check
    if (
      ["admin", "instructor"].includes(
        req.user.role
      )
    ) {
      return next();
    }

    const courseId =
      req.params.courseId ||
      req.body?.courseId;

    const enrollment =
      await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
        status: "active",
      });

    if (!enrollment) {
      throw new ApiError(
        403,
        "You are not enrolled in this course"
      );
    }

    next();
  }
);

 // Factory: resolves the course via lesson -> module -> course, using
 // whatever param name the route uses for the lesson id (":id" on lesson
 // detail routes, ":lessonId" on progress routes), then verifies the
 // student is enrolled in that course.
const createLessonEnrollmentMiddleware = (paramName) =>
  asyncWrapper(async (req, res, next) => {

    const lesson = await Lesson.findById(
      req.params[paramName]
    );

    if (!lesson) {
      throw new ApiError(
        404,
        "Lesson not found"
      );
    }

    const module = await Module.findById(
      lesson.module
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    req.courseId = module.course;

    // Allow admins and instructors to bypass enrollment check
    if (
      ["admin", "instructor"].includes(
        req.user.role
      )
    ) {
      return next();
    }

    const enrollment =
      await Enrollment.findOne({

        student: req.user._id,

        course: module.course,

        status: "active",

      });

    if (!enrollment) {

      throw new ApiError(
        403,
        "You are not enrolled in this course"
      );

    }

    req.enrollment = enrollment;

    next();

  });

// Lesson detail routes use ":id" for the lesson id.
export const verifyLessonEnrollment =
  createLessonEnrollmentMiddleware("id");

// Progress routes use ":lessonId" for the lesson id.
export const verifyLessonEnrollmentByLessonId =
  createLessonEnrollmentMiddleware("lessonId");

// Factory: resolves the course via quiz -> module -> course, using
// whatever param name the route uses for the quiz id (":id" on quiz
// routes, ":quizId" on progress routes), then verifies the student is
// enrolled in that course.
const createQuizEnrollmentMiddleware = (paramName) =>
  asyncWrapper(async (req, res, next) => {
    const quiz = await Quiz.findById(
      req.params[paramName]
    );

    if (!quiz) {
      throw new ApiError(
        404,
        "Quiz not found"
      );
    }

    const module = await Module.findById(
      quiz.module
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    req.courseId = module.course;

    // Allow admins and instructors to bypass enrollment check
    if (
      ["admin", "instructor"].includes(
        req.user.role
      )
    ) {
      return next();
    }

    const enrollment =
      await Enrollment.findOne({
        student: req.user._id,
        course: module.course,
        status: "active",
      });

    if (!enrollment) {
      throw new ApiError(
        403,
        "You are not enrolled in this course"
      );
    }

    req.enrollment = enrollment;

    next();
  });

// Quiz routes use ":id" for the quiz id.
export const verifyQuizEnrollment =
  createQuizEnrollmentMiddleware("id");

// Progress routes use ":quizId" for the quiz id.
export const verifyQuizEnrollmentByQuizId =
  createQuizEnrollmentMiddleware("quizId");