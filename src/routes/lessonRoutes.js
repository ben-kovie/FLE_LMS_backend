import express from "express";

import {
  createLesson,
  getModuleLessons,
  getSingleLesson,
  updateLesson,
  deleteLesson,
} from "../controllers/lessonController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

import { verifyLessonEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();


// GET LESSONS FOR MODULE
router.get( "/module/:moduleId", getModuleLessons );


// GET SINGLE LESSON
router.get( "/:id", protect, verifyLessonEnrollment, getSingleLesson );


// PROTECTED ROUTES FOR ADMIN AND INSTRUCTOR
router.use( protect, authorizeRoles("admin", "instructor") );

// CREATE LESSON
router.post( "/module/:moduleId", createLesson );

// UPDATE LESSON
router.put( "/:id", updateLesson );

// DELETE LESSON
router.delete( "/:id", deleteLesson );

export default router;