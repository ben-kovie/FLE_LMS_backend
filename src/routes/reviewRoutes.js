import express from "express";

import {
  leaveReview,
  getInstructorReviews,
  getCourseReviews,
} from "../controllers/reviewController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

// PUBLIC
router.get("/course/:courseId", getCourseReviews);

router.use(protect);

// STUDENT
router.post(
  "/course/:courseId",
  authorizeRoles("student"),
  leaveReview
);

// ADMIN / INSTRUCTOR
router.get(
  "/instructor/my-reviews",
  authorizeRoles("admin", "instructor"),
  getInstructorReviews
);

export default router;
