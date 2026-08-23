import User from "../models/userModel.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";


// GET MY PROFILE
export const getMyProfile = asyncWrapper(
  async (req, res) => {
    const user = await User.findById(req.user._id);

    res.status(200).json({
      success: true,
      user,
    });
  }
);


// UPDATE MY PROFILE
export const updateMyProfile = asyncWrapper(
  async (req, res) => {
    const { firstName, lastName, bio, phone, avatar } = req.body;

    const user = await User.findById(req.user._id);

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.bio = bio ?? user.bio;
    user.phone = phone ?? user.phone;
    user.avatar = avatar ?? user.avatar;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated",
      user,
    });
  }
);
