import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const enrollmentSchema =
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

      enrolledAt: {
        type: Date,
        default: Date.now,
      },

      status: {
        type: String,
        enum: [
          "active",
          "completed",
          "cancelled",
        ],
        default: "active",
      },

      amountPaid: {
        type: Number,
        default: 0,
      },

      paymentStatus: {
        type: String,
        enum: ["paid", "refunded"],
        default: "paid",
      },
    },
    {
      timestamps: true,
    }
  );

enrollmentSchema.index(
  {
    student: 1,
    course: 1,
  },
  {
    unique: true,
  }
);

const Enrollment = systemDB.model(
  "Enrollment",
  enrollmentSchema
);

export default Enrollment;