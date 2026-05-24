import express from "express";

import {
  createCourse,
  getCourses,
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
router.get("/:id", getSingleCourse);

// ADMIN / INSTRUCTOR
router.use( protect, authorizeRoles("admin", "instructor") );
router.post(  "/", createCourse);
router.put( "/:id", updateCourse );
router.delete( "/:id", deleteCourse );
router.patch( "/:id/publish", publishCourse);

export default router;