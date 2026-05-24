import express from "express";
import { createInvite,} from "../controllers/inviteController.js";
import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

router.post("/invite", protect, authorizeRoles("admin"), createInvite );

export default router;