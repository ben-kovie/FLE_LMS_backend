import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const certificateSchema =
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

      certificateId: {
        type: String,
        required: true,
        unique: true,
      },

      certificateUrl: {
        type: String,
        default: "",
      },

      issuedAt: {
        type: Date,
        default: Date.now,
      },
    },
    {
      timestamps: true,
    }
  );

const Certificate = systemDB.model(
  "Certificate",
  certificateSchema
);

export default Certificate;