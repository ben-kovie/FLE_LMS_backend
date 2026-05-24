import express from "express";

import {
  createModule,
  getCourseModules,
  getSingleModule,
  updateModule,
  deleteModule,
} from "../controllers/moduleController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

// GET ALL MODULES FOR A COURSE
router.get( "/course/:courseId", getCourseModules );

// GET SINGLE MODULE
router.get("/:id", getSingleModule);

// PROTECTED ROUTES FOR ADMIN AND INSTRUCTOR
router.use( protect, authorizeRoles("admin", "instructor") );

// CREATE MODULE
router.post( "/course/:courseId", createModule );

// UPDATE MODULE
router.put( "/:id", updateModule );

// DELETE MODULE
router.delete( "/:id", deleteModule );

export default router;