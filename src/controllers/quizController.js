import Quiz from "../models/quizModel.js";
import Module from "../models/modulesModel.js";
import QuizAttempt from "../models/quizAttemptModel.js";
import Course from "../models/courseModel.js";
import Progress from "../models/progressModel.js";

import ApiError from "../errorHandlers/ApiError.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";

import { containsId, recalculateProgress } from "../utils/progressUtils.js";


// CREATE QUIZ
export const createQuiz = asyncWrapper(
  async (req, res) => {
    const {
      title,
      passPercentage,
      questions,
      isPublished,
    } = req.body;

    const { moduleId } = req.params;

    const module = await Module.findById(
      moduleId
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    if (module.quiz) {
      throw new ApiError(
        400,
        "Module already has a quiz"
      );
    }

    const quiz = await Quiz.create({
      title,
      passPercentage,
      questions,
      isPublished: isPublished || false,
      module: moduleId,
    });

    module.quiz = quiz._id;

    await module.save();

    res.status(201).json({
      success: true,
      message: "Quiz created",
      quiz,
    });
  }
);


// GET QUIZZES FOR INSTRUCTOR (across all their courses)
export const getInstructorQuizzes = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);
    const titleByCourse = {};
    courses.forEach((c) => {
      titleByCourse[c._id.toString()] = c.title;
    });

    const modules = await Module.find({ course: { $in: courseIds } });
    const moduleIds = modules.map((m) => m._id);
    const courseByModule = {};
    modules.forEach((m) => {
      courseByModule[m._id.toString()] = m.course.toString();
    });

    const quizzes = await Quiz.find({ module: { $in: moduleIds } });
    const quizIds = quizzes.map((q) => q._id);

    const attemptCounts = await QuizAttempt.aggregate([
      { $match: { quiz: { $in: quizIds } } },
      { $group: { _id: "$quiz", count: { $sum: 1 } } },
    ]);
    const attemptsByQuiz = {};
    attemptCounts.forEach((a) => {
      attemptsByQuiz[a._id.toString()] = a.count;
    });

    const enriched = quizzes.map((q) => {
      const courseId = courseByModule[q.module.toString()];
      return {
        _id: q._id,
        title: q.title,
        passPercentage: q.passPercentage,
        isPublished: q.isPublished,
        questionsCount: q.questions.length,
        attempts: attemptsByQuiz[q._id.toString()] || 0,
        courseTitle: titleByCourse[courseId],
        courseId,
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      quizzes: enriched,
    });
  }
);


// GET QUIZ (INSTRUCTOR MANAGEMENT VIEW - includes correct answers)
export const getQuizForInstructor = asyncWrapper(
  async (req, res) => {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      throw new ApiError(404, "Quiz not found");
    }

    res.status(200).json({
      success: true,
      quiz,
    });
  }
);


// GET QUIZ
export const getQuiz = asyncWrapper(
  async (req, res) => {
    const quiz = await Quiz.findById(
      req.params.id
    );

    if (!quiz) {
      throw new ApiError(
        404,
        "Quiz not found"
      );
    }

    // Hide answers
    const sanitizedQuestions =
      quiz.questions.map((question) => ({
        _id: question._id,
        question: question.question,
        options: question.options,
      }));

    res.status(200).json({
      success: true,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        passPercentage:
          quiz.passPercentage,
        questions: sanitizedQuestions,
      },
    });
  }
);


// UPDATE QUIZ
export const updateQuiz = asyncWrapper(
  async (req, res) => {
    const quiz = await Quiz.findById(
      req.params.id
    );

    if (!quiz) {
      throw new ApiError(
        404,
        "Quiz not found"
      );
    }

    quiz.title =
      req.body.title || quiz.title;

    quiz.passPercentage =
      req.body.passPercentage ||
      quiz.passPercentage;

    quiz.questions =
      req.body.questions ||
      quiz.questions;

    if (req.body.isPublished !== undefined) {
      quiz.isPublished = req.body.isPublished;
    }

    await quiz.save();

    res.status(200).json({
      success: true,
      message: "Quiz updated",
      quiz,
    });
  }
);


// DELETE QUIZ
export const deleteQuiz = asyncWrapper(
  async (req, res) => {
    const quiz = await Quiz.findById(
      req.params.id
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

    if (module) {
      module.quiz = null;

      await module.save();
    }

    await quiz.deleteOne();

    res.status(200).json({
      success: true,
      message: "Quiz deleted",
    });
  }
);


// SUBMIT QUIZ
export const submitQuiz = asyncWrapper(
  async (req, res) => {
    const quiz = await Quiz.findById(
      req.params.id
    );

    if (!quiz) {
      throw new ApiError(
        404,
        "Quiz not found"
      );
    }

    const { answers } = req.body;

    let correctAnswers = 0;

    const evaluatedAnswers =
      quiz.questions.map(
        (question, index) => {
          const selectedAnswer =
            answers[index];

          const isCorrect =
            selectedAnswer ===
            question.correctAnswer;

          if (isCorrect) {
            correctAnswers++;
          }

          return {
            question:
              question.question,
            selectedAnswer,
            isCorrect,
          };
        }
      );

    const score = Math.round(
      (correctAnswers /
        quiz.questions.length) *
        100
    );

    const passed =
      score >= quiz.passPercentage;

    const previousAttempts =
      await QuizAttempt.countDocuments({
        student: req.user._id,
        quiz: quiz._id,
      });

    const attempt =
      await QuizAttempt.create({
        student: req.user._id,
        quiz: quiz._id,
        answers: evaluatedAnswers,
        score,
        passed,
        attemptNumber:
          previousAttempts + 1,
      });

    // UPDATE PROGRESS AUTOMATICALLY
    if (passed) {
      const module =
        await Module.findById(
          quiz.module
        );

      const course =
        await Course.findById(
          module.course
        );

      let progress =
        await Progress.findOne({
          student: req.user._id,
          course: course._id,
        });

      if (!progress) {
        progress =
          await Progress.create({
            student: req.user._id,
            course: course._id,
          });
      }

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
    }

    res.status(200).json({
      success: true,
      message: passed
        ? "Quiz passed"
        : "Quiz failed",
      result: {
        score,
        passed,
        totalQuestions:
          quiz.questions.length,
        correctAnswers,
        attemptNumber:
          attempt.attemptNumber,
      },
    });
  }
);