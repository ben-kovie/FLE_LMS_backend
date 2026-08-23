import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const announcementSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      default: null, // null = sent to all of the instructor's students
    },

    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Announcement title is required"],
      trim: true,
    },

    message: {
      type: String,
      required: [true, "Announcement message is required"],
    },
  },
  {
    timestamps: true,
  }
);

const Announcement = systemDB.model("Announcement", announcementSchema);

export default Announcement;
