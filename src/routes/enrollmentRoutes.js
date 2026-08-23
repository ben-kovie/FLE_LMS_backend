import express from "express";

import {
  enrollInCourse,
  getMyEnrollments,
  getCourseEnrollments,
  getAllInstructorStudents,
  cancelEnrollment,
} from "../controllers/enrollmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

// All routes are protected and require authentication
router.use(protect);

// ADMIN / INSTRUCTOR
router.get( "/students", authorizeRoles( "admin", "instructor"), getAllInstructorStudents );
router.get( "/course/:courseId", authorizeRoles(  "admin", "instructor"), getCourseEnrollments );

//protect student routes
router.use(authorizeRoles("student"));

// STUDENT
router.post( "/course/:courseId", enrollInCourse );
router.get( "/my-enrollments", getMyEnrollments );
router.patch( "/course/:courseId/cancel", cancelEnrollment );




export default router;