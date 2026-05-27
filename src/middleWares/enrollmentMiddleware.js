import Enrollment from "../models/enrollmentModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";

export const verifyEnrollment =
  asyncWrapper(async (
    req,
    res,
    next
  ) => {

    // Allow admin/instructor
    if (
      req.user.role === "admin" ||
      req.user.role === "instructor"
    ) {
      return next();
    }

    const courseId =
      req.params.courseId ||
      req.body.courseId;

    const enrollment =
      await Enrollment.findOne({
        student: req.user._id,
        course: courseId,
        status: "active",
      });

    if (!enrollment) {
      throw new ApiError(
        403,
        "You are not enrolled in this course"
      );
    }

    next();
  });