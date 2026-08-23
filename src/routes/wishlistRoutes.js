import express from "express";

import {
  addToWishlist,
  removeFromWishlist,
  getMyWishlist,
} from "../controllers/wishlistController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect, authorizeRoles("student"));

router.get("/my", getMyWishlist);
router.post("/course/:courseId", addToWishlist);
router.delete("/course/:courseId", removeFromWishlist);

export default router;
