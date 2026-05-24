import Lesson from "../models/lessonModel.js";
import Module from "../models/modulesModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// CREATE LESSON
export const createLesson = asyncWrapper(
  async (req, res) => {
    const {
      title,
      description,
      videoUrl,
      resources,
      duration,
      order,
    } = req.body;

    const { moduleId } = req.params;

    const module = await Module.findById(
      moduleId
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    const lesson = await Lesson.create({
      title,
      description,
      videoUrl,
      resources,
      duration,
      order,
      module: moduleId,
    });

    module.lessons.push(lesson._id);

    await module.save();

    res.status(201).json({
      success: true,
      message: "Lesson created",
      lesson,
    });
  }
);


// GET LESSONS BY MODULE
export const getModuleLessons =
  asyncWrapper(async (req, res) => {
    const { moduleId } = req.params;

    const lessons = await Lesson.find({
      module: moduleId,
    }).sort("order");

    res.status(200).json({
      success: true,
      count: lessons.length,
      lessons,
    });
  });


// GET SINGLE LESSON
export const getSingleLesson =
  asyncWrapper(async (req, res) => {
    const lesson = await Lesson.findById(
      req.params.id
    );

    if (!lesson) {
      throw new ApiError(
        404,
        "Lesson not found"
      );
    }

    res.status(200).json({
      success: true,
      lesson,
    });
  });


// UPDATE LESSON
export const updateLesson =
  asyncWrapper(async (req, res) => {
    const lesson = await Lesson.findById(
      req.params.id
    );

    if (!lesson) {
      throw new ApiError(
        404,
        "Lesson not found"
      );
    }

    lesson.title =
      req.body.title || lesson.title;

    lesson.description =
      req.body.description ||
      lesson.description;

    lesson.videoUrl =
      req.body.videoUrl ||
      lesson.videoUrl;

    lesson.resources =
      req.body.resources ||
      lesson.resources;

    lesson.duration =
      req.body.duration ||
      lesson.duration;

    lesson.order =
      req.body.order || lesson.order;

    await lesson.save();

    res.status(200).json({
      success: true,
      message: "Lesson updated",
      lesson,
    });
  });


// DELETE LESSON
export const deleteLesson =
  asyncWrapper(async (req, res) => {
    const lesson = await Lesson.findById(
      req.params.id
    );

    if (!lesson) {
      throw new ApiError(
        404,
        "Lesson not found"
      );
    }

    const module = await Module.findById(
      lesson.module
    );

    if (module) {
      module.lessons =
        module.lessons.filter(
          (lessonId) =>
            lessonId.toString() !==
            lesson._id.toString()
        );

      await module.save();
    }

    await lesson.deleteOne();

    res.status(200).json({
      success: true,
      message: "Lesson deleted",
    });
  });