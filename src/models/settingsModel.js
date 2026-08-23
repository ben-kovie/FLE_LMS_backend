import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const settingsSchema = new mongoose.Schema(
  {
    siteName: {
      type: String,
      default: "LMS",
    },

    siteDescription: {
      type: String,
      default: "A modern learning management system",
    },

    timezone: {
      type: String,
      default: "UTC",
    },

    dateFormat: {
      type: String,
      default: "MM/DD/YYYY",
    },

    timeFormat: {
      type: String,
      enum: ["12", "24"],
      default: "12",
    },
  },
  {
    timestamps: true,
  }
);

const Settings = systemDB.model("Settings", settingsSchema);

export default Settings;
