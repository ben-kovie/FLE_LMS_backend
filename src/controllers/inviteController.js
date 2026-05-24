import crypto from "crypto";
import  Invite  from "../models/inviteModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";

export const createInvite = asyncWrapper(
  async (req, res) => {
    const { email, role } = req.body;

   const existingInvite = await Invite.findOne({
  email,
  isUsed: false,
});

if (
  existingInvite &&
  existingInvite.expiresAt > Date.now()
) {
  throw new ApiError(
    400,
    "Invite already sent and still valid"
  );
}

if (existingInvite) {
  existingInvite.isUsed = true;
  await existingInvite.save();
}

    const token = crypto
      .randomBytes(32)
      .toString("hex");

    const invite = await Invite.create({
      email,
      role,
      token,
      expiresAt:
        Date.now() + 1000 * 60 * 60 * 24,
    });

    const inviteLink = `${req.protocol}://${req.get("host")}/api/v1/auth/register/${token}`;

    res.status(201).json({
      success: true,
      message: "Invite created",
      invite,
      inviteLink,
    });
  }
);