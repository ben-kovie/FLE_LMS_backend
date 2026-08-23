import express from "express";

import {
  createQuiz,
  getQuiz,
  getQuizForInstructor,
  getInstructorQuizzes,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
} from "../controllers/quizController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

import { verifyQuizEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

//protect all routes
router.use(protect);

// GET QUIZ
router.get("/:id", verifyQuizEnrollment, getQuiz);

// SUBMIT QUIZ
router.post( "/:id/submit", authorizeRoles("student"), verifyQuizEnrollment, submitQuiz );

// PROTECTED ROUTES FOR ADMIN AND INSTRUCTOR
router.use(  authorizeRoles("admin", "instructor") );

// GET ALL QUIZZES FOR INSTRUCTOR (must be before "/:id" catch-alls above, but
// those are already scoped with verifyQuizEnrollment for student use, so this is fine here)
router.get("/instructor/my-quizzes", getInstructorQuizzes);

// GET SINGLE QUIZ FOR MANAGEMENT (includes correct answers, for editing)
router.get("/manage/:id", getQuizForInstructor);

// CREATE QUIZ
router.post( "/module/:moduleId", createQuiz );

// UPDATE QUIZ
router.put( "/:id", updateQuiz );

// DELETE QUIZ
router.delete( "/:id", deleteQuiz );


export default router;