import express from "express";

import { getInstructorStats } from "../controllers/instructorController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin", "instructor"));

router.get("/stats", getInstructorStats);

export default router;
