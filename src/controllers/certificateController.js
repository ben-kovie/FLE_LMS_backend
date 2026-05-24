import Certificate from "../models/certificateModel.js";
import Progress from "../models/progressModel.js";

import ProjectSubmission from "../models/projectSubmissionModel.js";
import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// HELPER FUNCTION
const generateCertificateId = () => {
  return `CERT-${Date.now()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
};


// ISSUE CERTIFICATE
export const issueCertificate =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const course =
      await Course.findById(courseId);

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    const progress =
      await Progress.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (
      !progress ||
      !progress.isCourseCompleted
    ) {
      throw new ApiError(
        400,
        "Course not completed"
      );
    }

    const submission =
      await ProjectSubmission.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (!submission) {
      throw new ApiError(
        400,
        "Final project not submitted"
      );
    }

    if (
      submission.status !==
      "approved"
    ) {
      throw new ApiError(
        400,
        "Final project not approved"
      );
    }

    const existingCertificate =
      await Certificate.findOne({
        student: req.user._id,
        course: courseId,
      });

    if (existingCertificate) {
      return res.status(200).json({
        success: true,
        message:
          "Certificate already issued",
        certificate:
          existingCertificate,
      });
    }

    const certificateId =
      generateCertificateId();

    // Placeholder PDF URL
    const certificateUrl = `https://yourdomain.com/certificates/${certificateId}.pdf`;

    const certificate =
      await Certificate.create({
        student: req.user._id,
        course: courseId,
        certificateId,
        certificateUrl,
      });

    res.status(201).json({
      success: true,
      message:
        "Certificate issued successfully",
      certificate,
    });
  });


// GET MY CERTIFICATES
export const getMyCertificates =
  asyncWrapper(async (req, res) => {
    const certificates =
      await Certificate.find({
        student: req.user._id,
      }).populate(
        "course",
        "title"
      );

    res.status(200).json({
      success: true,
      count: certificates.length,
      certificates,
    });
  });


// VERIFY CERTIFICATE
export const verifyCertificate =
  asyncWrapper(async (req, res) => {
    const certificate =
      await Certificate.findOne({
        certificateId:
          req.params.certificateId,
      })
        .populate(
          "student",
          "fullName email"
        )
        .populate(
          "course",
          "title"
        );

    if (!certificate) {
      throw new ApiError(
        404,
        "Certificate not found"
      );
    }

    res.status(200).json({
      success: true,
      verified: true,
      certificate,
    });
  });