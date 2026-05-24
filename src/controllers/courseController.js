import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import User from "../models/userModel.js";


// CREATE COURSE
export const createCourse = asyncWrapper(
  async (req, res) => {
    const {
      title,
      description,
      thumbnail,
    } = req.body;

    const course = await Course.create({
      title,
      description,
      thumbnail,
      instructor: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  }
);


// GET ALL COURSES
export const getCourses = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find()
      .populate("instructor", "firstName lastName email")
      .populate("modules");

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  }
);


// GET SINGLE COURSE
export const getSingleCourse =
  asyncWrapper(async (req, res) => {
    const course = await Course.findById(
      req.params.id
    )
      .populate(
        "instructor",
        "firstName lastName email"
      )
      .populate({
        path: "modules",
        populate: {
          path: "lessons",
        },
      });

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    res.status(200).json({
      success: true,
      course,
    });
  });


// UPDATE COURSE
export const updateCourse =
  asyncWrapper(async (req, res) => {
    const course = await Course.findById(
      req.params.id
    );

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    course.title =
      req.body.title || course.title;

    course.description =
      req.body.description ||
      course.description;

    course.thumbnail =
      req.body.thumbnail ||
      course.thumbnail;

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course updated",
      course,
    });
  });


// DELETE COURSE
export const deleteCourse =
  asyncWrapper(async (req, res) => {
    const course = await Course.findById(
      req.params.id
    );

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    await course.deleteOne();

    res.status(200).json({
      success: true,
      message: "Course deleted",
    });
  });


// PUBLISH COURSE
export const publishCourse =
  asyncWrapper(async (req, res) => {
    const course = await Course.findById(
      req.params.id
    );

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    course.isPublished = true;

    await course.save();

    res.status(200).json({
      success: true,
      message: "Course published",
      course,
    });
  });