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

const router = express.Router();


// GET QUIZ
router.get("/:id", protect, getQuiz);

// PROTECTED ROUTES FOR ADMIN AND INSTRUCTOR
router.use( protect, authorizeRoles("admin", "instructor") );

// CREATE QUIZ
router.post( "/module/:moduleId", createQuiz );

// UPDATE QUIZ
router.put( "/:id", updateQuiz );

// DELETE QUIZ
router.delete( "/:id", deleteQuiz );

// SUBMIT QUIZ
router.post( "/:id/submit", submitQuiz );

export default router;