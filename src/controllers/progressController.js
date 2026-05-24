import Progress from "../models/progressModel.js";
import Course from "../models/courseModel.js";
import Module from "../models/modulesModel.js";
import Lesson from "../models/lessonModel.js";
import Quiz from "../models/quizModel.js";

import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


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

    const alreadyCompleted =
      progress.completedLessons.includes(
        lesson._id
      );

    if (!alreadyCompleted) {
      progress.completedLessons.push(
        lesson._id
      );
    }

    progress.lastAccessedLesson =
      lesson._id;

    await calculateProgress(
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

    const alreadyPassed =
      progress.passedQuizzes.includes(
        quiz._id
      );

    if (!alreadyPassed) {
      progress.passedQuizzes.push(
        quiz._id
      );
    }

    const moduleLessonsCompleted =
      module.lessons.every((lessonId) =>
        progress.completedLessons.includes(
          lessonId
        )
      );

    if (moduleLessonsCompleted) {
      const moduleAlreadyCompleted =
        progress.completedModules.includes(
          module._id
        );

      if (!moduleAlreadyCompleted) {
        progress.completedModules.push(
          module._id
        );
      }
    }

    await calculateProgress(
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
      })
        .populate("completedLessons")
        .populate("completedModules")
        .populate("passedQuizzes")
        .populate(
          "lastAccessedLesson"
        );

    if (!progress) {
      throw new ApiError(
        404,
        "Progress not found"
      );
    }

    res.status(200).json({
      success: true,
      progress,
    });
  });


// CALCULATE PROGRESS
const calculateProgress = async (
  progress,
  courseId
) => {
  const modules = await Module.find({
    course: courseId,
  });

  const totalModules = modules.length;

  if (totalModules === 0) {
    progress.completionPercentage = 0;
    return;
  }

  const completedModules =
    progress.completedModules.length;

  const percentage = Math.round(
    (completedModules / totalModules) *
      100
  );

  progress.completionPercentage =
    percentage;

  if (percentage === 100) {
    progress.isCourseCompleted = true;
  }
};