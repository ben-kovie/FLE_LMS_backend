import Quiz from "../models/quizModel.js";
import Module from "../models/modulesModel.js";
import QuizAttempt from "../models/quizAttemptModel.js";

import ApiError from "../errorHandlers/ApiError.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// CREATE QUIZ
export const createQuiz = asyncWrapper(
  async (req, res) => {
    const {
      title,
      passPercentage,
      questions,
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
        module.lessons.every(
          (lessonId) =>
            progress.completedLessons.includes(
              lessonId
            )
        );

      if (moduleLessonsCompleted) {
        const moduleAlreadyCompleted =
          progress.completedModules.includes(
            module._id
          );

        if (
          !moduleAlreadyCompleted
        ) {
          progress.completedModules.push(
            module._id
          );
        }
      }

      const modules =
        await Module.find({
          course: course._id,
        });

      const percentage =
        Math.round(
          (progress
            .completedModules
            .length /
            modules.length) *
            100
        );

      progress.completionPercentage =
        percentage;

      if (percentage === 100) {
        progress.isCourseCompleted =
          true;
      }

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