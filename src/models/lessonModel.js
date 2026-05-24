import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";


const lessonSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    videoUrl: {
      type: String,
      required: true,
    },

    resources: [
      {
        title: String,
        fileUrl: String,
      },
    ],

    duration: {
      type: Number,
      default: 0,
    },

    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
    },

    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Lesson = systemDB.model(
  "Lesson",
  lessonSchema
);

export default Lesson;