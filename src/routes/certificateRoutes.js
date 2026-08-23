import express from "express";

import {
  requestCertificate,
  getMyCertificates,
  verifyCertificate,
  getCertificateRequests,
  approveCertificateRequest,
  rejectCertificateRequest,
} from "../controllers/certificateController.js";

import {
  protect,
  authorizeRoles,
} from "../middleWares/authMiddleware.js";
import { verifyEnrollment } from "../middleWares/enrollmentMiddleware.js";

const router = express.Router();

// VERIFY CERTIFICATE (public)
router.get( "/verify/:certificateId", verifyCertificate );

router.use(protect);

// STUDENT
router.post( "/course/:courseId/request", verifyEnrollment, requestCertificate );
router.get( "/my-certificates", getMyCertificates );

// ADMIN / INSTRUCTOR
router.use(authorizeRoles("admin", "instructor"));
router.get( "/requests", getCertificateRequests );
router.patch( "/requests/:id/approve", approveCertificateRequest );
router.patch( "/requests/:id/reject", rejectCertificateRequest );

export default router;
