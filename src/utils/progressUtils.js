import Module from "../models/modulesModel.js";

// Safe membership check for arrays of Mongoose ObjectIds. Array.includes()
// compares objects by reference, so two ObjectId instances representing the
// same id (e.g. one freshly fetched, one already stored on the progress
// document) are never considered equal by it - this silently breaks every
// "already completed / already passed" and "are all lessons done" check
// that relies on it.
export const containsId = (list, id) =>
  list.some((item) => item.equals(id));

// Recomputes progress.completedModules, completionPercentage, and
// isCourseCompleted from scratch based on progress.completedLessons and
// progress.passedQuizzes.
//
// Recomputing from scratch (rather than incrementally pushing to
// completedModules from individual handlers) makes this correct regardless
// of the order lessons/quizzes are completed in, and correctly treats a
// module with no quiz as completable by lessons alone.
export const recalculateProgress = async (progress, courseId) => {
  const modules = await Module.find({ course: courseId });
  const totalModules = modules.length;

  const completedModuleIds = modules
    .filter((module) => {
      const lessonsDone = module.lessons.every((lessonId) =>
        containsId(progress.completedLessons, lessonId)
      );

      const quizDone =
        !module.quiz || containsId(progress.passedQuizzes, module.quiz);

      return lessonsDone && quizDone;
    })
    .map((module) => module._id);

  progress.completedModules = completedModuleIds;

  if (totalModules === 0) {
    progress.completionPercentage = 0;
    return progress;
  }

  progress.completionPercentage = Math.round(
    (completedModuleIds.length / totalModules) * 100
  );

  if (progress.completionPercentage === 100) {
    progress.isCourseCompleted = true;
  }

  return progress;
};
