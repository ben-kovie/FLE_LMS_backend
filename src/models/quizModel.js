import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },

    options: [
      {
        type: String,
        required: true,
      },
    ],

    correctAnswer: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const quizSchema = new mongoose.Schema(
  {
    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    passPercentage: {
      type: Number,
      default: 70,
    },

    isPublished: {
      type: Boolean,
      default: false,
    },

    questions: [questionSchema],
  },
  {
    timestamps: true,
  }
);

const Quiz = systemDB.model(
  "Quiz",
  quizSchema
);

export default Quiz;