import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const assignmentSubmissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    githubLink: {
      type: String,
      default: "",
    },

    fileUrl: {
      type: String,
      default: "",
    },

    notes: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "submitted", "graded"],
      default: "pending",
    },

    grade: {
      type: Number,
      default: null,
    },

    feedback: {
      type: String,
      default: "",
    },

    submittedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

assignmentSubmissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

const AssignmentSubmission = systemDB.model(
  "AssignmentSubmission",
  assignmentSubmissionSchema
);

export default AssignmentSubmission;
