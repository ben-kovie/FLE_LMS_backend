import express from "express";

import {
  submitProject,
  getMySubmission,
  getAllSubmissions,
  reviewSubmission,
} from "../controllers/projectSubmissionController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

import { verifyEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

router.use(protect);


// STUDENT
router.post( "/course/:courseId", authorizeRoles("student"), verifyEnrollment, submitProject );
router.get( "/course/:courseId/me", authorizeRoles("student"), verifyEnrollment, getMySubmission );

// ADMIN / INSTRUCTOR
router.get( "/", authorizeRoles("admin", "instructor" ), getAllSubmissions );
router.patch("/:id/review", authorizeRoles( "admin", "instructor" ), reviewSubmission);

export default router;