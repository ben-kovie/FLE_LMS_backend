import express from "express";

import {
  createQuiz,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
} from "../controllers/quizController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

import { verifyEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

//protect all routes
router.use(protect);

// GET QUIZ
router.get("/:id", verifyEnrollment, getQuiz);

// SUBMIT QUIZ
router.post( "/:id/submit", authorizeRoles("student"), verifyEnrollment, submitQuiz );

// PROTECTED ROUTES FOR ADMIN AND INSTRUCTOR
router.use(  authorizeRoles("admin", "instructor") );

// CREATE QUIZ
router.post( "/module/:moduleId", createQuiz );

// UPDATE QUIZ
router.put( "/:id", updateQuiz );

// DELETE QUIZ
router.delete( "/:id", deleteQuiz );


export default router;