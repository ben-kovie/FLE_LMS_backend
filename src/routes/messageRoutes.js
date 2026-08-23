import express from "express";

import {
  sendMessage,
  getMyConversations,
  getThreadWithUser,
  markThreadAsRead,
  getContacts,
  getUnreadCount,
} from "../controllers/messageController.js";

import { protect } from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/", sendMessage);
router.get("/conversations", getMyConversations);
router.get("/contacts", getContacts);
// Must come before "/:userId" - otherwise Express would match
// "unread-count" as a userId param instead of this route.
router.get("/unread-count", getUnreadCount);
router.get("/:userId", getThreadWithUser);
router.patch("/:userId/read", markThreadAsRead);

export default router;
