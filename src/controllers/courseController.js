import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import User from "../models/userModel.js";
import { cascadeDeleteCourse } from "../utils/cascadeDeleteCourse.js";


// CREATE COURSE
export const createCourse = asyncWrapper(
  async (req, res) => {
    const {
      title,
      description,
      thumbnail,
      category,
      level,
      price,
    } = req.body;

    const course = await Course.create({
      title,
      description,
      thumbnail,
      category,
      level,
      price,
      instructor: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      course,
    });
  }
);


// GET MY COURSES (instructor's own courses, published or draft)
export const getMyCourses = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({
      instructor: req.user._id,
    }).populate("modules");

    res.status(200).json({
      success: true,
      count: courses.length,
      courses,
    });
  }
);


// GET ALL COURSES
// GET ALL COURSES (public - published only)
export const getCourses = asyncWrapper(
  async (req, res) => {
    const courses = await Course.find({ isPublished: true, reviewStatus: "approved" })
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
        populate: [
          { path: "lessons" },
          { path: "quiz", select: "title passPercentage" },
        ],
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

    course.category =
      req.body.category ??
      course.category;

    course.level =
      req.body.level ||
      course.level;

    course.price =
      req.body.price ??
      course.price;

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

    await cascadeDeleteCourse(course._id);
    await course.deleteOne();

    res.status(200).json({
      success: true,
      message: "Course and all related data deleted",
    });
  });


// PUBLISH / UNPUBLISH COURSE (toggle)
export const publishCourse =
  asyncWrapper(async (req, res, next) => {
    const course = await Course.findById(
      req.params.id
    );

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    if (!course.isPublished && course.reviewStatus !== "approved") {
      return next(
        new ApiError(400, "This course must be approved by an admin before it can be published")
      );
    }

    course.isPublished = !course.isPublished;

    await course.save();

    res.status(200).json({
      success: true,
      message: course.isPublished ? "Course published" : "Course unpublished",
      course,
    });
  });