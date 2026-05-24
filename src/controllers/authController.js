import bcrypt from "bcryptjs";
import crypto from "crypto";
import User  from "../models/userModel.js";
import Invite from "../models/inviteModel.js";
import generateToken from "../utils/token.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";

export const registerWithInvite =
  asyncWrapper(async (req, res) => {
    const { token } = req.params;

    const { firstName, lastName, password } = req.body;

    const invite = await Invite.findOne({
      token,
    });

    if (!invite) {
      throw new ApiError(
        404,
        "Invalid invite token"
      );
    }

    if (invite.isUsed) {
      throw new ApiError(
        400,
        "Invite already used"
      );
    }

    if (invite.expiresAt < Date.now()) {
      throw new ApiError(
        400,
        "Invite expired"
      );
    }

    const existingUser = await User.findOne({
      email: invite.email,
    });

    if (existingUser) {
      throw new ApiError(
        400,
        "User already exists"
      );
    }

    const user = await User.create({
      firstName, lastName,
      email: invite.email,
      password,
      role: invite.role,
    });

    invite.isUsed = true;

    await invite.save();

    res.status(201).json({
      success: true,
      message: "Registration successful",
      user
    });
  });

export const loginUser = asyncWrapper(
  async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email })
      .select("+password");

    if (!user) {
      throw new ApiError(
        401,
        "Invalid credentials"
      );
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      throw new ApiError(
        401,
        "Invalid credentials"
      );
    }

    res.status(200).json({
      success: true,
      token : generateToken(user._id),
      user,
    });
  }
);

export const forgotPassword =
  asyncWrapper(async (req, res, next) => {

    const { email } = req.body;

    const user = await User.findOne({
      email,
    });

    if (!user) {
      return next(
        new ApiError(
          "Invalid email",
          401
        )
      );
    }

    const resetToken =
      user.createPasswordResetToken();

    await user.save({
      validateBeforeSave: false,
    });

    const resetURL =
      `${req.protocol}://${req.get("host")}/api/v1/auth/resetPassword/${resetToken}`;

    res.status(200).json({
      success: true,
      message:
        "Password reset token generated",
      resetURL,
    });
});

export const resetPassword =
  asyncWrapper(async (req, res, next) => {

    const hashedToken = crypto
      .createHash("sha256")
      .update(req.params.token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      return next(
        new ApiError(
          "Token invalid or expired",
          401
        )
      );
    }

    user.password = req.body.password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Password reset successfully",
    });
});

export const logoutUser = asyncWrapper(async (req, res, next)=>{
    res.clearCookie("token")
    res.status(200)
    .json({ message: 'Logged out' });
})