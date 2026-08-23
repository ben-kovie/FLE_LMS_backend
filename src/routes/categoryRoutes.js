import express from "express";

import { listCategories } from "../controllers/categoryController.js";
import { protect } from "../middleWares/authMiddleware.js";

const router = express.Router();

// Any authenticated user (student, instructor, admin) can list categories.
// Managing categories (create/delete) stays admin-only under /admin/categories.
router.get("/", protect, listCategories);

export default router;
