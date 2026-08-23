import bcrypt from "bcryptjs";
import User from '../models/userModel.js';
import Course from '../models/courseModel.js';
import Enrollment from '../models/enrollmentModel.js';
import Invite from '../models/inviteModel.js';
import Category from '../models/categoryModel.js';
import Certificate from '../models/certificateModel.js';
import Settings from '../models/settingsModel.js';
import AuditLog from '../models/auditLogModel.js';
import { cascadeDeleteCourse } from '../utils/cascadeDeleteCourse.js';
import { cascadeDeleteUser } from '../utils/cascadeDeleteUser.js';
import { logAction } from '../utils/auditLogger.js';
import ApiError from '../errorHandlers/ApiError.js';
import asyncWrapper from '../errorHandlers/asyncWrapper.js';

export const createAdmin = asyncWrapper(
  async (req, res, next) => {
    // Require a setup secret so this route can't be hit by anyone on the internet.
    // Set ADMIN_SETUP_KEY in your .env and pass it as { setupKey } in the request body.
    const { firstName, lastName, email, password, setupKey } = req.body;

    if (!process.env.ADMIN_SETUP_KEY || setupKey !== process.env.ADMIN_SETUP_KEY) {
      return next(
        new ApiError(403, 'Invalid or missing setup key')
      );
    }

    const existingUser = await User.findOne({
      email,
    });

    if (existingUser) {
      return next(
        new ApiError(400, 'User with this email already exists')
      );
    }

    const admin = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: 'admin',
    });

    res.status(201).json({
      success: true,
      data: admin,
    });
  }
);


// GET PLATFORM-WIDE STATS
export const getAdminStats = asyncWrapper(
  async (req, res) => {
    const [totalStudents, totalInstructors, totalCourses, publishedCourses, totalEnrollments] =
      await Promise.all([
        User.countDocuments({ role: "student" }),
        User.countDocuments({ role: "instructor" }),
        Course.countDocuments(),
        Course.countDocuments({ isPublished: true }),
        Enrollment.countDocuments({ status: { $in: ["active", "completed"] } }),
      ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalInstructors,
        totalCourses,
        publishedCourses,
        totalEnrollments,
      },
    });
  }
);


// GET ALL USERS (optional ?role=student|instructor|admin filter)
export const getAllUsers = asyncWrapper(
  async (req, res) => {
    const filter = {};
    if (req.query.role) {
      filter.role = req.query.role;
    }

    const users = await User.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  }
);


// ACTIVATE / DEACTIVATE A USER (toggle)
export const toggleUserStatus = asyncWrapper(
  async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    if (user.role === "admin") {
      return next(new ApiError(400, "Cannot deactivate an admin account"));
    }

    user.isActive = !user.isActive;
    await user.save();

    await logAction(
      req,
      user.isActive ? "Activated user" : "Deactivated user",
      `${user.firstName} ${user.lastName} (${user.email})`
    );

    res.status(200).json({
      success: true,
      message: user.isActive ? "User activated" : "User deactivated",
      user,
    });
  }
);


// DELETE A USER (admin) - removes a student or instructor account and
// cascades through every collection that references them (see
// cascadeDeleteUser). Admin accounts can't be deleted through this route.
export const deleteUserAdmin = asyncWrapper(
  async (req, res, next) => {
    const user = await User.findById(req.params.id);

    if (!user) {
      return next(new ApiError(404, "User not found"));
    }

    if (user.role === "admin") {
      return next(new ApiError(400, "Cannot delete an admin account"));
    }

    await cascadeDeleteUser(user._id, user.role);
    await User.findByIdAndDelete(user._id);

    await logAction(
      req,
      `Deleted ${user.role} (cascaded)`,
      `${user.firstName} ${user.lastName} (${user.email})`
    );

    res.status(200).json({
      success: true,
      message: "User and all related data deleted",
    });
  }
);


// GET ALL COURSES (admin - every status, unlike the public endpoint)
export const getAllCoursesAdmin = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find()
      .populate("instructor", "firstName lastName email")
      .populate("modules")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  }
);


// DELETE A COURSE (admin override)
// DELETE A COURSE (admin override)
// Cascades through every collection that references this course so
// deleting a course never leaves orphaned enrollments, progress,
// certificates, reviews, modules/lessons/quizzes, etc. behind.
export const deleteCourseAdmin = asyncWrapper(
  async (req, res, next) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return next(new ApiError(404, "Course not found"));
    }

    await cascadeDeleteCourse(course._id);
    await Course.findByIdAndDelete(course._id);

    await logAction(req, "Deleted course (cascaded)", course.title);

    res.status(200).json({
      success: true,
      message: "Course and all related data deleted",
    });
  }
);


// GET ALL INVITES
export const getAllInvites = asyncWrapper(
  async (req, res) => {
    const invites = await Invite.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: invites.length,
      invites,
    });
  }
);


// REVOKE AN INVITE (marks it used so the link stops working)
export const revokeInvite = asyncWrapper(
  async (req, res, next) => {
    const invite = await Invite.findById(req.params.id);

    if (!invite) {
      return next(new ApiError(404, "Invite not found"));
    }

    invite.isUsed = true;
    await invite.save();

    await logAction(req, "Revoked invite", invite.email);

    res.status(200).json({
      success: true,
      message: "Invite revoked",
    });
  }
);

// DELETE A SINGLE INVITE ROW (just removes it from the list/history - not
// the same as revoking, which invalidates a still-pending link).
export const deleteInvite = asyncWrapper(
  async (req, res, next) => {
    const invite = await Invite.findById(req.params.id);

    if (!invite) {
      return next(new ApiError(404, "Invite not found"));
    }

    await invite.deleteOne();

    res.status(200).json({
      success: true,
      message: "Invite deleted",
    });
  }
);

// CLEAR ALL USED/EXPIRED INVITES (bulk cleanup so the list doesn't grow
// forever - deliberately leaves any still-pending invite untouched).
export const clearInvites = asyncWrapper(
  async (req, res) => {
    const result = await Invite.deleteMany({
      $or: [{ isUsed: true }, { expiresAt: { $lt: new Date() } }],
    });

    res.status(200).json({
      success: true,
      message: `Cleared ${result.deletedCount} invite(s)`,
      deletedCount: result.deletedCount,
    });
  }
);

// ==================== CATEGORIES ====================

export const getCategories = asyncWrapper(
  async (req, res) => {
    const categories = await Category.find().sort({ name: 1 });

    // Attach a live course count per category (matched by name, since
    // Course.category is a free-text field set from this list)
    const courseCounts = await Course.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    const countByName = {};
    courseCounts.forEach((c) => {
      countByName[c._id] = c.count;
    });

    const enriched = categories.map((c) => ({
      ...c.toObject(),
      coursesCount: countByName[c.name] || 0,
    }));

    res.status(200).json({
      success: true,
      count: enriched.length,
      categories: enriched,
    });
  }
);

export const createCategory = asyncWrapper(
  async (req, res, next) => {
    const { name, description } = req.body;

    const existing = await Category.findOne({ name });
    if (existing) {
      return next(new ApiError(400, "Category already exists"));
    }

    const category = await Category.create({ name, description });

    await logAction(req, "Created category", name);

    res.status(201).json({
      success: true,
      message: "Category created",
      category,
    });
  }
);

export const deleteCategory = asyncWrapper(
  async (req, res, next) => {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return next(new ApiError(404, "Category not found"));
    }

    await logAction(req, "Deleted category", category.name);

    res.status(200).json({
      success: true,
      message: "Category deleted",
    });
  }
);


// ==================== COURSE REVIEW ====================

export const getPendingCourseReviews = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ reviewStatus: "pending" })
      .populate("instructor", "firstName lastName email")
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  }
);

export const approveCourseReview = asyncWrapper(
  async (req, res, next) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return next(new ApiError(404, "Course not found"));
    }

    course.reviewStatus = "approved";
    course.reviewedBy = req.user._id;
    course.reviewedAt = new Date();
    await course.save();

    await logAction(req, "Approved course", course.title);

    res.status(200).json({
      success: true,
      message: "Course approved",
      course,
    });
  }
);

export const rejectCourseReview = asyncWrapper(
  async (req, res, next) => {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return next(new ApiError(404, "Course not found"));
    }

    course.reviewStatus = "rejected";
    course.reviewedBy = req.user._id;
    course.reviewedAt = new Date();
    await course.save();

    await logAction(req, "Rejected course", course.title);

    res.status(200).json({
      success: true,
      message: "Course rejected",
      course,
    });
  }
);


// ==================== ENROLLMENTS (platform-wide) ====================

export const getAllEnrollmentsAdmin = asyncWrapper(
  async (req, res) => {
    const enrollments = await Enrollment.find()
      .populate("student", "firstName lastName email")
      .populate("course", "title price")
      .sort({ enrolledAt: -1 })
      .limit(500);

    res.status(200).json({
      success: true,
      count: enrollments.length,
      enrollments,
    });
  }
);


// PAYMENT/REFUND DISABLED FOR NOW
// // REFUND ENROLLMENT (admin) - flips paymentStatus to "refunded" and cancels
// // the enrollment. There's no real payment gateway wired up, so this is a
// // manual/ledger-only refund - it just makes the status stick so it's
// // reflected in the Enrollments and Payments pages.
// export const refundEnrollment = asyncWrapper(
//   async (req, res, next) => {
//     const enrollment = await Enrollment.findById(req.params.id);
//
//     if (!enrollment) {
//       return next(new ApiError(404, "Enrollment not found"));
//     }
//
//     if (enrollment.paymentStatus === "refunded") {
//       return res.status(200).json({
//         success: true,
//         message: "Enrollment already refunded",
//         enrollment,
//       });
//     }
//
//     enrollment.paymentStatus = "refunded";
//     enrollment.status = "cancelled";
//     await enrollment.save();
//
//     await logAction(req, "Refunded enrollment", enrollment._id.toString());
//
//     res.status(200).json({
//       success: true,
//       message: "Enrollment refunded",
//       enrollment,
//     });
//   }
// );


// ==================== CERTIFICATES (platform-wide) ====================

export const getAllCertificatesAdmin = asyncWrapper(
  async (req, res) => {
    const certificates = await Certificate.find({ status: "approved" })
      .populate("student", "firstName lastName email")
      .populate("course", "title")
      .sort({ issuedAt: -1 });

    res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  }
);


// PAYMENT DISABLED FOR NOW
// // ==================== PAYMENTS (derived, no real payment gateway) ====================
//
// export const getPlatformPayments = asyncWrapper(
//   async (req, res) => {
//     const enrollments = await Enrollment.find({ amountPaid: { $gt: 0 } })
//       .populate("student", "firstName lastName")
//       .populate("course", "title")
//       .sort({ enrolledAt: -1 })
//       .limit(200);
//
//     const totalRevenue = enrollments.reduce(
//       (sum, e) => sum + (e.paymentStatus === "paid" ? e.amountPaid : 0),
//       0
//     );
//     const totalRefunds = enrollments.reduce(
//       (sum, e) => sum + (e.paymentStatus === "refunded" ? e.amountPaid : 0),
//       0
//     );
//
//     res.status(200).json({
//       success: true,
//       summary: {
//         totalRevenue,
//         totalTransactions: enrollments.length,
//         totalRefunds,
//         netRevenue: totalRevenue - totalRefunds,
//       },
//       transactions: enrollments,
//     });
//   }
// );


// ==================== ANALYTICS (derived from existing data) ====================

export const getPlatformAnalytics = asyncWrapper(
  async (req, res) => {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      activeStudents,
      newStudents,
      newCourses,
      topCourses,
      categoryBreakdown,
    ] = await Promise.all([
      Enrollment.distinct("student", { status: "active" }).then((ids) => ids.length),
      User.countDocuments({ role: "student", createdAt: { $gte: thirtyDaysAgo } }),
      Course.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
      Enrollment.aggregate([
        { $group: { _id: "$course", enrollments: { $sum: 1 } } },
        { $sort: { enrollments: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "courses",
            localField: "_id",
            foreignField: "_id",
            as: "course",
          },
        },
        { $unwind: "$course" },
        { $project: { title: "$course.title", enrollments: 1 } },
      ]),
      Course.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        activeStudents,
        newStudents,
        newCourses,
        completionRate: null, // requires course-level completion aggregation across all Progress docs; omitted for now
        topCourses,
        categoryBreakdown,
      },
    });
  }
);


// ==================== SETTINGS ====================

export const getSettings = asyncWrapper(
  async (req, res) => {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({});
    }

    res.status(200).json({
      success: true,
      settings,
    });
  }
);

export const updateSettings = asyncWrapper(
  async (req, res) => {
    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create(req.body);
    } else {
      Object.assign(settings, req.body);
      await settings.save();
    }

    await logAction(req, "Updated system settings");

    res.status(200).json({
      success: true,
      message: "Settings updated",
      settings,
    });
  }
);


// ==================== AUDIT LOGS ====================

export const getAuditLogs = asyncWrapper(
  async (req, res) => {
    const logs = await AuditLog.find()
      .populate("user", "firstName lastName email")
      .sort({ createdAt: -1 })
      .limit(200);

    res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  }
);
