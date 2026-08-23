import Certificate from "../models/certificateModel.js";
import Progress from "../models/progressModel.js";

import ProjectSubmission from "../models/projectSubmissionModel.js";
import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import { generateCertificatePdf } from "../utils/certificatePdf.js";


// HELPER FUNCTION
const generateCertificateId = () => {
  return `CERT-${Date.now()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;
};


// REQUEST CERTIFICATE (student)
// Creates a pending certificate request once the course is completed and
// the final project has been approved. An instructor must approve it
// before certificateUrl is populated - see approveCertificateRequest.
export const requestCertificate =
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
          "Certificate request already exists",
        certificate:
          existingCertificate,
      });
    }

    const certificateId =
      generateCertificateId();

    const certificate =
      await Certificate.create({
        student: req.user._id,
        course: courseId,
        certificateId,
        status: "pending",
      });

    res.status(201).json({
      success: true,
      message:
        "Certificate requested - awaiting instructor approval",
      certificate,
    });
  });


// GET CERTIFICATE REQUESTS (instructor, across their courses)
// Optional ?status=pending|approved|rejected query filter
export const getCertificateRequests =
  asyncWrapper(async (req, res) => {
    const courses = await Course.find({ instructor: req.user._id });
    const courseIds = courses.map((c) => c._id);

    const filter = { course: { $in: courseIds } };
    if (req.query.status) {
      filter.status = req.query.status;
    }

    const requests = await Certificate.find(filter)
      .populate("student", "firstName lastName email")
      .populate("course", "title")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  });


// APPROVE CERTIFICATE REQUEST (instructor)
export const approveCertificateRequest =
  asyncWrapper(async (req, res) => {
    const certificate = await Certificate.findById(req.params.id)
      .populate("student", "firstName lastName")
      .populate("course", "title");

    if (!certificate) {
      throw new ApiError(404, "Certificate request not found");
    }

    certificate.status = "approved";
    certificate.reviewedBy = req.user._id;
    certificate.reviewedAt = new Date();
    certificate.issuedAt = new Date();

    // Generate the actual PDF file on disk, then point certificateUrl at
    // wherever this server is actually running (not a hardcoded domain) -
    // it's served statically from /certificates, see app.js.
    await generateCertificatePdf({
      certificateId: certificate.certificateId,
      studentName: `${certificate.student.firstName} ${certificate.student.lastName}`,
      courseTitle: certificate.course.title,
      issuedAt: certificate.issuedAt,
    });

    certificate.certificateUrl = `${req.protocol}://${req.get(
      "host"
    )}/certificates/${certificate.certificateId}.pdf`;

    await certificate.save();

    res.status(200).json({
      success: true,
      message: "Certificate approved and issued",
      certificate,
    });
  });


// REJECT CERTIFICATE REQUEST (instructor)
export const rejectCertificateRequest =
  asyncWrapper(async (req, res) => {
    const certificate = await Certificate.findById(req.params.id);

    if (!certificate) {
      throw new ApiError(404, "Certificate request not found");
    }

    certificate.status = "rejected";
    certificate.reviewedBy = req.user._id;
    certificate.reviewedAt = new Date();

    await certificate.save();

    res.status(200).json({
      success: true,
      message: "Certificate request rejected",
      certificate,
    });
  });


// GET MY CERTIFICATES (student) - only approved ones, so the Certificates
// page only shows real, downloadable certificates.
export const getMyCertificates =
  asyncWrapper(async (req, res) => {
    const certificates =
      await Certificate.find({
        student: req.user._id,
        status: "approved",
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
          "firstName lastName email"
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