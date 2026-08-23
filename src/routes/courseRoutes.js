import express from "express";

import {
  createCourse,
  getCourses,
  getMyCourses,
  getSingleCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
} from "../controllers/courseController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();


// PUBLIC
router.get("/", getCourses);

// ADMIN / INSTRUCTOR (must come before "/:id" so "my-courses" isn't read as an id)
router.get("/my-courses", protect, authorizeRoles("admin", "instructor"), getMyCourses);

router.get("/:id", getSingleCourse);

// ADMIN / INSTRUCTOR
router.use( protect, authorizeRoles("admin", "instructor") );
router.post(  "/", createCourse);
router.put( "/:id", updateCourse );
router.delete( "/:id", deleteCourse );
router.patch( "/:id/publish", publishCourse);

export default router;