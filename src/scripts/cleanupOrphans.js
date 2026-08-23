// One-off cleanup for documents left behind by course deletions that
// happened BEFORE cascadeDeleteCourse existed. Safe to run more than
// once - it only removes documents that reference a course/module/
// quiz/assignment that no longer exists.
//
// Run with:  node src/scripts/cleanupOrphans.js

import dotenv from "dotenv";
import mongoose from "mongoose";
import { connnectDB } from "../utils/connectDB.js";

dotenv.config({ path: "./src/config/.env" });

import Course from "../models/courseModel.js";
import Module from "../models/modulesModel.js";
import Lesson from "../models/lessonModel.js";
import Quiz from "../models/quizModel.js";
import QuizAttempt from "../models/quizAttemptModel.js";
import Assignment from "../models/assignmentModel.js";
import AssignmentSubmission from "../models/assignmentSubmissionModel.js";
import Enrollment from "../models/enrollmentModel.js";
import Progress from "../models/progressModel.js";
import Certificate from "../models/certificateModel.js";
import Review from "../models/reviewModel.js";
import WishlistItem from "../models/wishlistModel.js";
import ProjectSubmission from "../models/projectSubmissionModel.js";
import Announcement from "../models/announcementModel.js";

async function run() {
  await connnectDB();

  const validCourseIds = (await Course.find().select("_id")).map((c) => c._id.toString());

  const courseScoped = [
    { name: "Module", model: Module },
    { name: "Enrollment", model: Enrollment },
    { name: "Progress", model: Progress },
    { name: "Certificate", model: Certificate },
    { name: "Review", model: Review },
    { name: "WishlistItem", model: WishlistItem },
    { name: "ProjectSubmission", model: ProjectSubmission },
    { name: "Assignment", model: Assignment },
    // Announcement.course is nullable (null = "all students"), so only
    // orphan-check the ones that actually reference a course.
    { name: "Announcement", model: Announcement, courseRequired: false },
  ];

  const report = {};

  for (const { name, model, courseRequired = true } of courseScoped) {
    const filter = courseRequired
      ? { course: { $nin: validCourseIds } }
      : { course: { $ne: null, $nin: validCourseIds } };
    const result = await model.deleteMany(filter);
    report[name] = result.deletedCount;
  }

  // Second pass: anything scoped to modules/quizzes/assignments that
  // just got deleted above (or were already orphaned themselves).
  const validModuleIds = (await Module.find().select("_id")).map((m) => m._id.toString());
  const validQuizIds = (await Quiz.find().select("_id")).map((q) => q._id.toString());
  const validAssignmentIds = (await Assignment.find().select("_id")).map((a) => a._id.toString());

  report.Lesson = (
    await Lesson.deleteMany({ module: { $nin: validModuleIds } })
  ).deletedCount;

  report.Quiz = (
    await Quiz.deleteMany({ module: { $nin: validModuleIds } })
  ).deletedCount;

  report.QuizAttempt = (
    await QuizAttempt.deleteMany({ quiz: { $nin: validQuizIds } })
  ).deletedCount;

  report.AssignmentSubmission = (
    await AssignmentSubmission.deleteMany({ assignment: { $nin: validAssignmentIds } })
  ).deletedCount;

  console.log("Orphan cleanup complete:");
  console.table(report);

  await mongoose.disconnect();
  process.exit(0);
}

run().catch((err) => {
  console.error("Cleanup failed:", err);
  process.exit(1);
});
