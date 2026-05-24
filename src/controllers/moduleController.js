import Module from "../models/modulesModel.js";
import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// CREATE MODULE
export const createModule = asyncWrapper(
  async (req, res) => {
    const { title, description, order } =
      req.body;

    const { courseId } = req.params;

    const course = await Course.findById(
      courseId
    );

    if (!course) {
      throw new ApiError(
        404,
        "Course not found"
      );
    }

    const module = await Module.create({
      title,
      description,
      order,
      course: courseId,
    });

    course.modules.push(module._id);

    await course.save();

    res.status(201).json({
      success: true,
      message: "Module created",
      module,
    });
  }
);


// GET MODULES BY COURSE
export const getCourseModules =
  asyncWrapper(async (req, res) => {
    const { courseId } = req.params;

    const modules = await Module.find({
      course: courseId,
    })
      .populate("lessons")
      .populate("quiz")
      .sort("order");

    res.status(200).json({
      success: true,
      count: modules.length,
      modules,
    });
  });


// GET SINGLE MODULE
export const getSingleModule =
  asyncWrapper(async (req, res) => {
    const module = await Module.findById(
      req.params.id
    )
      .populate("lessons")
      .populate("quiz");

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    res.status(200).json({
      success: true,
      module,
    });
  });


// UPDATE MODULE
export const updateModule =
  asyncWrapper(async (req, res) => {
    const module = await Module.findById(
      req.params.id
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    module.title =
      req.body.title || module.title;

    module.description =
      req.body.description ||
      module.description;

    module.order =
      req.body.order || module.order;

    await module.save();

    res.status(200).json({
      success: true,
      message: "Module updated",
      module,
    });
  });


// DELETE MODULE
export const deleteModule =
  asyncWrapper(async (req, res) => {
    const module = await Module.findById(
      req.params.id
    );

    if (!module) {
      throw new ApiError(
        404,
        "Module not found"
      );
    }

    const course = await Course.findById(
      module.course
    );

    if (course) {
      course.modules =
        course.modules.filter(
          (moduleId) =>
            moduleId.toString() !==
            module._id.toString()
        );

      await course.save();
    }

    await module.deleteOne();

    res.status(200).json({
      success: true,
      message: "Module deleted",
    });
  });