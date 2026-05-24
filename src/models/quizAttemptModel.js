import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";


const answerSchema = new mongoose.Schema(
  {
    question: String,

    selectedAnswer: String,

    isCorrect: Boolean,
  },
  {
    _id: false,
  }
);

const quizAttemptSchema =
  new mongoose.Schema(
    {
      student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Quiz",
        required: true,
      },

      answers: [answerSchema],

      score: {
        type: Number,
        default: 0,
      },

      passed: {
        type: Boolean,
        default: false,
      },

      attemptNumber: {
        type: Number,
        default: 1,
      },
    },
    {
      timestamps: true,
    }
  );

const QuizAttempt = systemDB.model(
  "QuizAttempt",
  quizAttemptSchema
);

export default QuizAttempt;