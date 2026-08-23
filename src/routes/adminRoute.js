import express from 'express';
import {
  createAdmin,
  getAdminStats,
  getAllUsers,
  toggleUserStatus,
  deleteUserAdmin,
  getAllCoursesAdmin,
  deleteCourseAdmin,
  getAllInvites,
  revokeInvite,
  deleteInvite,
  clearInvites,
  getCategories,
  createCategory,
  deleteCategory,
  getPendingCourseReviews,
  approveCourseReview,
  rejectCourseReview,
  getAllEnrollmentsAdmin,
  // PAYMENT/REFUND DISABLED FOR NOW: refundEnrollment,
  getAllCertificatesAdmin,
  // PAYMENT DISABLED FOR NOW: getPlatformPayments,
  getPlatformAnalytics,
  getSettings,
  updateSettings,
  getAuditLogs,
} from '../controllers/adminController.js';

import {
  protect,
  authorizeRoles,
} from '../middleWares/authMiddleware.js';

const router = express.Router();

// Public setup route (protected internally by ADMIN_SETUP_KEY, not JWT)
router.post('/create-admin', createAdmin);

router.use(protect, authorizeRoles('admin'));

router.get('/stats', getAdminStats);

router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUserAdmin);

router.get('/courses', getAllCoursesAdmin);
router.delete('/courses/:id', deleteCourseAdmin);

router.get('/course-reviews', getPendingCourseReviews);
router.patch('/course-reviews/:id/approve', approveCourseReview);
router.patch('/course-reviews/:id/reject', rejectCourseReview);

router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/enrollments', getAllEnrollmentsAdmin);
// PAYMENT/REFUND DISABLED FOR NOW: router.patch('/enrollments/:id/refund', refundEnrollment);
router.get('/certificates', getAllCertificatesAdmin);

// PAYMENT DISABLED FOR NOW: router.get('/payments', getPlatformPayments);
router.get('/analytics', getPlatformAnalytics);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);

router.get('/invites', getAllInvites);
router.patch('/invites/:id/revoke', revokeInvite);
router.delete('/invites/clear', clearInvites);
router.delete('/invites/:id', deleteInvite);

router.get('/audit-logs', getAuditLogs);

export default router;
