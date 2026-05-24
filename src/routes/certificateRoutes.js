import express from "express";

import {
  issueCertificate,
  getMyCertificates,
  verifyCertificate,
} from "../controllers/certificateController.js";

import { protect } from "../middleWares/authMiddleware.js";

const router = express.Router();

// VERIFY CERTIFICATE
router.get( "/verify/:certificateId", verifyCertificate );

//protect all routes after this middleware
router.use(protect);

// ISSUE CERTIFICATE
router.post( "/course/:courseId/issue", issueCertificate );

// GET MY CERTIFICATES
router.get( "/my-certificates", getMyCertificates );


export default router;