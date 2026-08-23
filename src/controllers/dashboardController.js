import Enrollment from "../models/enrollmentModel.js";
import Progress from "../models/progressModel.js";
import Certificate from "../models/certificateModel.js";
import QuizAttempt from "../models/quizAttemptModel.js";
import Module from "../models/modulesModel.js";
import Quiz from "../models/quizModel.js";

import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// GET DASHBOARD STATS
// Built entirely from data that already exists: Enrollment, Progress,
// Certificate, QuizAttempt. Nothing fabricated.
export const getDashboardStats = asyncWrapper(
  async (req, res) => {
    const studentId = req.user._id;

    const [
      enrolledCourses,
      progressDocs,
      certificatesCount,
      quizAttempts,
    ] = await Promise.all([
      Enrollment.countDocuments({
        student: studentId,
        status: "active",
      }),
      Progress.find({ student: studentId }),
      Certificate.countDocuments({ student: studentId }),
      QuizAttempt.find({ student: studentId }),
    ]);

    const completedLessons = progressDocs.reduce(
      (total, progress) => total + progress.completedLessons.length,
      0
    );

    const averageScore =
      quizAttempts.length > 0
        ? Math.round(
            quizAttempts.reduce((sum, attempt) => sum + attempt.score, 0) /
              quizAttempts.length
          )
        : 0;

    res.status(200).json({
      success: true,
      stats: {
        enrolledCourses,
        completedLessons,
        certificates: certificatesCount,
        averageScore,
      },
    });
  }
);


// GET CONTINUE LEARNING
// Enrolled courses that are not yet 100% complete, most recently
// updated first.
export const getContinueLearning = asyncWrapper(
  async (req, res) => {
    const studentId = req.user._id;

    const enrollments = await Enrollment.find({
      student: studentId,
      status: "active",
    }).populate("course", "title");

    const courseIds = enrollments.map((e) => e.course?._id).filter(Boolean);

    const progressDocs = await Progress.find({
      student: studentId,
      course: { $in: courseIds },
    }).sort({ updatedAt: -1 });

    const progressByCourse = {};
    progressDocs.forEach((p) => {
      progressByCourse[p.course.toString()] = p;
    });

    const continueLearning = enrollments
      .filter((e) => e.course)
      .map((e) => {
        const progress = progressByCourse[e.course._id.toString()];
        return {
          courseId: e.course._id,
          title: e.course.title,
          progress: progress?.completionPercentage || 0,
        };
      })
      .filter((c) => c.progress < 100)
      .slice(0, 5);

    res.status(200).json({
      success: true,
      continueLearning,
    });
  }
);


// GET UPCOMING QUIZZES
// Quizzes belonging to modules in the student's enrolled courses that
// they have not yet passed.
export const getUpcomingQuizzes = asyncWrapper(
  async (req, res) => {
    const studentId = req.user._id;

    const enrollments = await Enrollment.find({
      student: studentId,
      status: "active",
    });

    const courseIds = enrollments.map((e) => e.course);

    const modules = await Module.find({
      course: { $in: courseIds },
      quiz: { $ne: null },
    }).populate("quiz", "title");

    const progressDocs = await Progress.find({
      student: studentId,
      course: { $in: courseIds },
    });

    const passedQuizIds = new Set();
    progressDocs.forEach((p) => {
      p.passedQuizzes.forEach((quizId) => passedQuizIds.add(quizId.toString()));
    });

    const upcomingQuizzes = modules
      .filter((m) => m.quiz && !passedQuizIds.has(m.quiz._id.toString()))
      .map((m) => ({
        quizId: m.quiz._id,
        title: m.quiz.title,
        moduleTitle: m.title,
      }))
      .slice(0, 5);

    res.status(200).json({
      success: true,
      upcomingQuizzes,
    });
  }
);
