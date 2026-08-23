import mongoose from "mongoose";
import { systemDB } from "../utils/connectDB.js";

const wishlistItemSchema = new mongoose.Schema(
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
  },
  {
    timestamps: true,
  }
);

// Prevent the same student wishlisting the same course twice
wishlistItemSchema.index(
  { student: 1, course: 1 },
  { unique: true }
);

const WishlistItem = systemDB.model("WishlistItem", wishlistItemSchema);

export default WishlistItem;
