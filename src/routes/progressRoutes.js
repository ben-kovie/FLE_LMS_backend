import express from "express";

import {
  markLessonComplete,
  markQuizPassed,
  getCourseProgress,
} from "../controllers/progressController.js";

import { protect } from "../middleWares/authMiddleware.js";

import {
  verifyEnrollment,
  verifyLessonEnrollmentByLessonId,
  verifyQuizEnrollmentByQuizId,
} from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

router.use(protect);

// MARK LESSON COMPLETE
router.post( "/lessons/:lessonId/complete", verifyLessonEnrollmentByLessonId, markLessonComplete );

// MARK QUIZ PASSED
router.post( "/quizzes/:quizId/pass", verifyQuizEnrollmentByQuizId, markQuizPassed );

// GET COURSE PROGRESS
router.get( "/course/:courseId", verifyEnrollment, getCourseProgress );

export default router;