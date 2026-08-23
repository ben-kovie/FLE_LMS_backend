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

// Deletes everything that references a course - modules, lessons,
// quizzes/attempts, assignments/submissions, enrollments, progress,
// certificates, reviews, wishlist entries, project submissions, and
// course-scoped announcements - so a course deletion never leaves
// orphaned documents behind. Does NOT delete the Course document
// itself; the caller does that after this resolves.
export async function cascadeDeleteCourse(courseId) {
  const modules = await Module.find({ course: courseId }).select("_id quiz");
  const moduleIds = modules.map((m) => m._id);
  const quizIds = modules.filter((m) => m.quiz).map((m) => m.quiz);

  const assignments = await Assignment.find({ course: courseId }).select("_id");
  const assignmentIds = assignments.map((a) => a._id);

  await Promise.all([
    QuizAttempt.deleteMany({ quiz: { $in: quizIds } }),
    Quiz.deleteMany({ module: { $in: moduleIds } }),
    Lesson.deleteMany({ module: { $in: moduleIds } }),
    AssignmentSubmission.deleteMany({ assignment: { $in: assignmentIds } }),
    Assignment.deleteMany({ course: courseId }),
    Module.deleteMany({ course: courseId }),
    Enrollment.deleteMany({ course: courseId }),
    Progress.deleteMany({ course: courseId }),
    Certificate.deleteMany({ course: courseId }),
    Review.deleteMany({ course: courseId }),
    WishlistItem.deleteMany({ course: courseId }),
    ProjectSubmission.deleteMany({ course: courseId }),
    Announcement.deleteMany({ course: courseId }),
  ]);
}
