import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const reviewSchema = new mongoose.Schema(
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

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// One review per student per course
reviewSchema.index({ student: 1, course: 1 }, { unique: true });

const Review = systemDB.model("Review", reviewSchema);

export default Review;
