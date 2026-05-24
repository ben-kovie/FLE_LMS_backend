import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const projectSubmissionSchema =
  new mongoose.Schema(
    {
      student: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      course: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: true,
      },

      githubLink: {
        type: String,
        default: "",
      },

      liveProjectLink: {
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
        enum: [
          "pending",
          "approved",
          "rejected",
        ],
        default: "pending",
      },

      feedback: {
        type: String,
        default: "",
      },

      reviewedBy: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      reviewedAt: {
        type: Date,
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

const ProjectSubmission =
  systemDB.model(
    "ProjectSubmission",
    projectSubmissionSchema
  );

export default ProjectSubmission;