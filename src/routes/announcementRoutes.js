import express from "express";

import {
  createAnnouncement,
  getInstructorAnnouncements,
  getMyAnnouncements,
} from "../controllers/announcementController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// STUDENT
router.get("/my", authorizeRoles("student"), getMyAnnouncements);

// ADMIN / INSTRUCTOR
router.use(authorizeRoles("admin", "instructor"));
router.post("/", createAnnouncement);
router.get("/instructor/my-announcements", getInstructorAnnouncements);

export default router;
