import express from "express";

import {
  createAssignment,
  updateAssignment,
  deleteAssignment,
  getInstructorAssignments,
  getAssignmentSubmissions,
  gradeSubmission,
  submitAssignment,
  getMyCourseAssignments,
} from "../controllers/assignmentController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";

const router = express.Router();

router.use(protect);

// STUDENT
router.get(
  "/course/:courseId/my",
  authorizeRoles("student"),
  getMyCourseAssignments
);
router.post(
  "/:id/submit",
  authorizeRoles("student"),
  submitAssignment
);

// ADMIN / INSTRUCTOR
router.use(authorizeRoles("admin", "instructor"));
router.post("/course/:courseId", createAssignment);
router.get("/", getInstructorAssignments);
router.put("/:id", updateAssignment);
router.delete("/:id", deleteAssignment);
router.get("/:id/submissions", getAssignmentSubmissions);
router.patch("/submissions/:id/grade", gradeSubmission);

export default router;
