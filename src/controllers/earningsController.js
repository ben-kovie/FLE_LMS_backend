// PAYMENT/EARNINGS DISABLED FOR NOW - entire controller commented out
// import Course from "../models/courseModel.js";
// import Enrollment from "../models/enrollmentModel.js";
// import Payout from "../models/payoutModel.js";
// import asyncWrapper from "../errorHandlers/asyncWrapper.js";
//
//
// // GET INSTRUCTOR EARNINGS
// // Derived entirely from Course.price x number of active enrollments per
// // course - there is no payment gateway wired in, so this is a straight
// // calculation, not a ledger of actual transactions.
// export const getInstructorEarnings = asyncWrapper(
//   async (req, res) => {
//     const courses = await Course.find({ instructor: req.user._id });
//     const courseIds = courses.map((c) => c._id);
//     const priceByCourse = {};
//     courses.forEach((c) => {
//       priceByCourse[c._id.toString()] = c.price || 0;
//     });
//
//     const enrollments = await Enrollment.find({
//       course: { $in: courseIds },
//       status: { $in: ["active", "completed"] },
//     });
//
//     const now = new Date();
//     const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
//     const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
//
//     let totalEarnings = 0;
//     let thisMonth = 0;
//     let lastMonth = 0;
//
//     enrollments.forEach((e) => {
//       const price = priceByCourse[e.course.toString()] || 0;
//       totalEarnings += price;
//
//       if (e.enrolledAt >= startOfThisMonth) {
//         thisMonth += price;
//       } else if (e.enrolledAt >= startOfLastMonth && e.enrolledAt < startOfThisMonth) {
//         lastMonth += price;
//       }
//     });
//
//     const payouts = await Payout.find({ instructor: req.user._id }).sort({
//       createdAt: -1,
//     });
//
//     const pendingPayout = payouts
//       .filter((p) => p.status === "pending")
//       .reduce((sum, p) => sum + p.amount, 0);
//
//     res.status(200).json({
//       success: true,
//       earnings: {
//         totalEarnings,
//         thisMonth,
//         lastMonth,
//         pendingPayout,
//       },
//       recentPayouts: payouts.slice(0, 5),
//     });
//   }
// );
//
