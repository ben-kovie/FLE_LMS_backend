import bcrypt from "bcryptjs";
import crypto from "crypto";
import User  from "../models/userModel.js";
import Invite from "../models/inviteModel.js";
import generateToken from "../utils/token.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import { sendEmail } from "../utils/sendEmail.js";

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

    if (!user.isActive) {
      throw new ApiError(
        403,
        "Your account has been deactivated. Please contact an admin."
      );
    }

    const userData = {
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  role: user.role,
};

    res.status(200).json({
      success: true,
      token : generateToken(user._id),
      user: userData,
    });
  }
);

export const forgotPassword =
  asyncWrapper(async (req, res, next) => {

    const { email } = req.body;

    const user = await User.findOne({
      email,
    });

    // Always respond the same way whether or not the email is registered -
    // otherwise this endpoint becomes a way to check who has an account
    // ("email enumeration"). We only do the real work below if a user
    // actually exists.
    const genericResponse = {
      success: true,
      message: "If that email is registered, a reset link has been sent.",
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const resetToken =
      user.createPasswordResetToken();

    await user.save({
      validateBeforeSave: false,
    });

    // Points to the FRONTEND page that collects the new password and then
    // calls PATCH /api/v1/user/resetPassword/:token - not the backend API
    // directly, since a user clicking this link needs to see a form.
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetURL = `${frontendUrl}/reset-password/${resetToken}`;

    try {
      await sendEmail({
        to: user.email,
        subject: "Reset your password",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>Reset your password</h2>
            <p>
              We got a request to reset your password. This link expires in 15 minutes.
              If you didn't request this, you can safely ignore this email.
            </p>
            <p style="margin: 24px 0;">
              <a href="${resetURL}"
                 style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">
                Reset Password
              </a>
            </p>
            <p style="color:#666;font-size:13px;">
              Or paste this link into your browser:<br />${resetURL}
            </p>
          </div>
        `,
      });
    } catch (err) {
      // Undo the token so it doesn't sit there valid-but-unreachable, and
      // report a generic failure - this branch only runs for real accounts,
      // so the message here is intentionally the same shape as a normal
      // error (not the enumeration-safe response above) since the user
      // already proved their intent by trying to reset a real account.
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });

      console.error("Failed to send password reset email:", err.message);
      return next(new ApiError(500, "Unable to send reset email right now. Please try again shortly."));
    }

    res.status(200).json(genericResponse);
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

// CHANGE PASSWORD (logged-in user changing their own password, given they
// know their current one - distinct from forgotPassword/resetPassword,
// which is for when they've lost access entirely).
export const changePassword = asyncWrapper(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");

  const isMatch = await bcrypt.compare(currentPassword, user.password);

  if (!isMatch) {
    throw new ApiError(401, "Current password is incorrect");
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});

export const logoutUser = asyncWrapper(async (req, res, next)=>{
    res.clearCookie("token")
    res.status(200)
    .json({ message: 'Logged out' });
})