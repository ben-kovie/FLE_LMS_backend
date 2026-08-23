import Lesson from "../models/lessonModel.js";
import Module from "../models/modulesModel.js";
import Progress from "../models/progressModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import { recalculateProgress } from "../utils/progressUtils.js";


// ==========================
// CREATE LESSON
// ==========================
export const createLesson = asyncWrapper(async (req, res) => {
  const { moduleId } = req.params;

  const module = await Module.findById(moduleId);

  if (!module) {
    throw new ApiError(404, "Module not found");
  }

  const lesson = await Lesson.create({
    title: req.body.title,
    description: req.body.description,
    content: req.body.content,
    videoUrl: req.body.videoUrl,
    thumbnail: req.body.thumbnail,
    duration: req.body.duration,
    order: req.body.order,
    isPreview: req.body.isPreview,
    resources: req.body.resources,
    module: moduleId,
  });

  module.lessons.push(lesson._id);

  await module.save();

  res.status(201).json({
    success: true,
    message: "Lesson created successfully",
    lesson,
  });
});


// ==========================
// GET ALL LESSONS IN MODULE
// ==========================
export const getModuleLessons = asyncWrapper(async (req, res) => {

  const lessons = await Lesson.find({
    module: req.params.moduleId,
  }).sort({ order: 1 });

  res.status(200).json({
    success: true,
    count: lessons.length,
    lessons,
  });

});


// ==========================
// GET SINGLE LESSON
// ==========================
export const getSingleLesson = asyncWrapper(async (req, res) => {

  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    throw new ApiError(404, "Lesson not found");
  }

  const lessons = await Lesson.find({
    module: lesson.module,
  }).sort({ order: 1 });

  const currentIndex = lessons.findIndex(
    (item) => item._id.toString() === lesson._id.toString()
  );

  const previousLesson =
    currentIndex > 0
      ? lessons[currentIndex - 1]
      : null;

  const nextLesson =
    currentIndex < lessons.length - 1
      ? lessons[currentIndex + 1]
      : null;

  // req.courseId is set by the verifyLessonEnrollment middleware that runs
  // before this controller (see routes/lessonRoutes.js), so we don't need
  // an extra Module/Course lookup here.
  let progress = null;
  let isCompleted = false;

  if (req.courseId) {
    progress = await Progress.findOne({
      student: req.user._id,
      course: req.courseId,
    });

    if (progress) {
      // Self-heal: recompute from scratch on every read so an already-
      // stuck/stale progress record (e.g. saved before a fix, or where a
      // quiz was passed before all lessons were marked complete) always
      // reflects the correct state.
      await recalculateProgress(progress, req.courseId);
      await progress.save();

      isCompleted = progress.completedLessons.some(
        (id) => id.toString() === lesson._id.toString()
      );
    }
  }

  res.status(200).json({
    success: true,
    lesson,
    previousLesson,
    nextLesson,
    progress,
    isCompleted,
  });

});


// ==========================
// UPDATE LESSON
// ==========================
export const updateLesson = asyncWrapper(async (req, res) => {

  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    throw new ApiError(404, "Lesson not found");
  }

  lesson.title =
    req.body.title ?? lesson.title;

  lesson.description =
    req.body.description ??
    lesson.description;

  lesson.content =
    req.body.content ??
    lesson.content;

  lesson.videoUrl =
    req.body.videoUrl ??
    lesson.videoUrl;

  lesson.thumbnail =
    req.body.thumbnail ??
    lesson.thumbnail;

  lesson.duration =
    req.body.duration ??
    lesson.duration;

  lesson.order =
    req.body.order ??
    lesson.order;

  lesson.isPreview =
    req.body.isPreview ??
    lesson.isPreview;

  lesson.resources =
    req.body.resources ??
    lesson.resources;

  await lesson.save();

  res.status(200).json({
    success: true,
    message: "Lesson updated successfully",
    lesson,
  });

});


// ==========================
// DELETE LESSON
// ==========================
export const deleteLesson = asyncWrapper(async (req, res) => {

  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    throw new ApiError(404, "Lesson not found");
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
    message: "Lesson deleted successfully",
  });

});