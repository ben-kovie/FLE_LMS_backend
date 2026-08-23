import express from "express";

import {
  getDashboardStats,
  getContinueLearning,
  getUpcomingQuizzes,
} from "../controllers/dashboardController.js";

import { protect } from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/stats", getDashboardStats);
router.get("/continue-learning", getContinueLearning);
router.get("/upcoming-quizzes", getUpcomingQuizzes);

export default router;
