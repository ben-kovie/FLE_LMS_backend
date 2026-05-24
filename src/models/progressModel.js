import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const progressSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },

    completedLessons: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Lesson",
      },
    ],

    completedModules: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Module",
      },
    ],

    passedQuizzes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Quiz",
      },
    ],

    completionPercentage: {
      type: Number,
      default: 0,
    },

    isCourseCompleted: {
      type: Boolean,
      default: false,
    },

    lastAccessedLesson: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lesson",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Progress = systemDB.model(
  "Progress",
  progressSchema
);

export default Progress;