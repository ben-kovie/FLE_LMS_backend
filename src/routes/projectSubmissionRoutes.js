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

const router = express.Router();

router.use(protect);


// STUDENT
router.post( "/course/:courseId", authorizeRoles("student"), submitProject );
router.get( "/course/:courseId/me", authorizeRoles("student"), getMySubmission );

// ADMIN / INSTRUCTOR
router.get( "/", authorizeRoles("admin", "instructor" ), getAllSubmissions );
router.patch("/:id/review", authorizeRoles( "admin", "instructor" ), reviewSubmission);

export default router;