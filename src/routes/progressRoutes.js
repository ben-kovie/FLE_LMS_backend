import express from "express";

import {
  markLessonComplete,
  markQuizPassed,
  getCourseProgress,
} from "../controllers/progressController.js";

import { protect } from "../middleWares/authMiddleware.js";

import { verifyEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

router.use(protect);
router.use(verifyEnrollment);

// MARK LESSON COMPLETE
router.post( "/lessons/:lessonId/complete",  markLessonComplete );

// MARK QUIZ PASSED
router.post( "/quizzes/:quizId/pass", markQuizPassed );

// GET COURSE PROGRESS
router.get( "/course/:courseId", getCourseProgress );

export default router;