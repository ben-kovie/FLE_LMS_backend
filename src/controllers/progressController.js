import Progress from "../models/progressModel.js";
import Course from "../models/courseModel.js";
import Module from "../models/modulesModel.js";
import Lesson from "../models/lessonModel.js";
import Quiz from "../models/quizModel.js";

import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";

import { containsId, recalculateProgress } from "../utils/progressUtils.js";


// CREATE OR GET PROGRESS
const getOrCreateProgress =
  async (studentId, courseId) => {
    let progress =
      await Progress.findOne({
        student: studentId,
        course: courseId,
      });

    if (!progress) {
      progress =
        await Progress.create({
          student: studentId,
          course: courseId,
        });
    }

    return progress;
  };


// MARK LESSON COMPLETE
export const markLessonComplete =
  asyncWrapper(async (req, res) => {
    const { lessonId } = req.params;

    const lesson = await Lesson.findById(
      lessonId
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

    const course = await Course.findById(
      module.course
    );

    const progress =
      await getOrCreateProgress(
        req.user._id,
        course._id
      );

    const alreadyCompleted = containsId(
      progress.completedLessons,
      lesson._id
    );

    if (!alreadyCompleted) {
      progress.completedLessons.push(
        lesson._id
      );
    }

    progress.lastAccessedLesson =
      lesson._id;

    await recalculateProgress(
      progress,
      course._id
    );

    await progress.save();

    res.status(200).json({
      success: true,
      message: "Lesson completed",
      progress,
    });
  });


// MARK QUIZ PASSED
export const markQuizPassed =
  asyncWrapper(async (req, res) => {
    const { quizId } = req.params;

    const quiz = await Quiz.findById(
      quizId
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

    const course = await Course.findById(
      module.course
    );

    const progress =
      await getOrCreateProgress(
        req.user._id,
        course._id
      );

    const alreadyPassed = containsId(
      progress.passedQuizzes,
      quiz._id
    );

    if (!alreadyPassed) {
      progress.passedQuizzes.push(
        quiz._id
      );
    }

    await recalculateProgress(
      progress,
      course._id
    );

    await progress.save();

    res.status(200).json({
      success: true,
      message: "Quiz passed recorded",
      progress,
    });
  });


// GET USER PROGRESS
export const getCourseProgress =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const progress =
      await Progress.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (!progress) {
      throw new ApiError(
        404,
        "Progress not found"
      );
    }

    // Self-heal: recompute from scratch on every read so any progress
    // record saved by older, buggy logic (or created out of order) always
    // reflects the correct state, not just newly-recorded activity.
    await recalculateProgress(
      progress,
      courseId
    );

    await progress.save();

    await progress.populate([
      "completedLessons",
      "completedModules",
      "passedQuizzes",
      "lastAccessedLesson",
    ]);

    res.status(200).json({
      success: true,
      progress,
    });
  });
