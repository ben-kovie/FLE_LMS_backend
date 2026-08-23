import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

// Resource Schema
const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "pdf",
        "doc",
        "zip",
        "link",
        "github",
        "video",
        "other",
      ],
      default: "link",
    },
  },
  {
    _id: true,
  }
);

// Lesson Schema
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
      trim: true,
    },

    // Full lesson notes/content
    content: {
      type: String,
      default: "",
    },

    // Optional lesson video
    videoUrl: {
      type: String,
      default: "",
      trim: true,
    },

    // Lesson thumbnail/image
    thumbnail: {
      type: String,
      default: "",
      trim: true,
    },

    // Duration in minutes
    duration: {
      type: Number,
      default: 0,
      min: 0,
    },

    // Display order inside the module
    order: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Whether students can preview this lesson without enrolling
    isPreview: {
      type: Boolean,
      default: false,
    },

    // Parent module
    module: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Module",
      required: true,
    },

    // Downloadable resources
    resources: [resourceSchema],
  },
  {
    timestamps: true,
  }
);

// Faster lookups when retrieving lessons in a module
lessonSchema.index({
  module: 1,
  order: 1,
});

const Lesson = systemDB.model(
  "Lesson",
  lessonSchema
);

export default Lesson;