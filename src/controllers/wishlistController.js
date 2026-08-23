import WishlistItem from "../models/wishlistModel.js";
import Course from "../models/courseModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// ADD TO WISHLIST
export const addToWishlist = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);

    if (!course) {
      throw new ApiError(404, "Course not found");
    }

    const existing = await WishlistItem.findOne({
      student: req.user._id,
      course: courseId,
    });

    if (existing) {
      throw new ApiError(400, "Course already in wishlist");
    }

    const item = await WishlistItem.create({
      student: req.user._id,
      course: courseId,
    });

    res.status(201).json({
      success: true,
      message: "Added to wishlist",
      item,
    });
  }
);


// REMOVE FROM WISHLIST
export const removeFromWishlist = asyncWrapper(
  async (req, res) => {
    const { courseId } = req.params;

    const item = await WishlistItem.findOneAndDelete({
      student: req.user._id,
      course: courseId,
    });

    if (!item) {
      throw new ApiError(404, "Course not found in wishlist");
    }

    res.status(200).json({
      success: true,
      message: "Removed from wishlist",
    });
  }
);


// GET MY WISHLIST
export const getMyWishlist = asyncWrapper(
  async (req, res) => {
    const items = await WishlistItem.find({
      student: req.user._id,
    }).populate({
      path: "course",
      populate: { path: "instructor", select: "firstName lastName" },
    });

    res.status(200).json({
      success: true,
      count: items.length,
      wishlist: items,
    });
  }
);
