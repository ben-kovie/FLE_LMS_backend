import Course from "../models/courseModel.js";
import Enrollment from "../models/enrollmentModel.js";
import Progress from "../models/progressModel.js";
import Certificate from "../models/certificateModel.js";
import Review from "../models/reviewModel.js";
import WishlistItem from "../models/wishlistModel.js";
import ProjectSubmission from "../models/projectSubmissionModel.js";
import QuizAttempt from "../models/quizAttemptModel.js";
import AssignmentSubmission from "../models/assignmentSubmissionModel.js";
import Message from "../models/messageModel.js";
import Announcement from "../models/announcementModel.js";
import { cascadeDeleteCourse } from "./cascadeDeleteCourse.js";

// Deletes everything that references a user, tailored to their role, so
// removing a user never leaves orphaned documents behind. Does NOT delete
// the User document itself; the caller does that after this resolves.
//
// Student data: enrollments, progress, certificates, reviews, wishlist
// entries, project submissions, quiz attempts, assignment submissions, and
// messages they sent or received.
//
// Instructor data: same student-side cleanup (an instructor can also be
// enrolled as a student), plus every course they own is fully cascade-
// deleted (via cascadeDeleteCourse) along with any instructor-wide
// announcements not tied to a specific course.
export async function cascadeDeleteUser(userId, role) {
  await Promise.all([
    Enrollment.deleteMany({ student: userId }),
    Progress.deleteMany({ student: userId }),
    Certificate.deleteMany({ student: userId }),
    Review.deleteMany({ student: userId }),
    WishlistItem.deleteMany({ student: userId }),
    ProjectSubmission.deleteMany({ student: userId }),
    QuizAttempt.deleteMany({ student: userId }),
    AssignmentSubmission.deleteMany({ student: userId }),
    Message.deleteMany({ $or: [{ sender: userId }, { recipient: userId }] }),
  ]);

  if (role === "instructor") {
    const courses = await Course.find({ instructor: userId }).select("_id");

    for (const course of courses) {
      await cascadeDeleteCourse(course._id);
    }

    await Course.deleteMany({ instructor: userId });
    await Announcement.deleteMany({ instructor: userId });
  }
}
