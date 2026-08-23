import crypto from "crypto";
import  Invite  from "../models/inviteModel.js";
import ApiError from "../errorHandlers/ApiError.js";
import asyncWrapper from "../errorHandlers/asyncWrapper.js";
import { sendEmail } from "../utils/sendEmail.js";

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

    // Points to the FRONTEND page that collects name/password and then
    // calls POST /api/v1/user/register/:token — not the backend API directly,
    // since a user clicking this link needs to see a form, not raw JSON.
    // Set FRONTEND_URL in your .env, e.g. FRONTEND_URL=http://localhost:5173
    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const inviteLink = `${frontendUrl}/register/${token}`;

    // Try to email the invite. If sending fails (bad SMTP creds, provider
    // down, etc.) we still keep the invite - it's already valid and the
    // admin can copy inviteLink from the response and share it manually.
    // We just tell the frontend whether the email actually went out.
    let emailSent = true;
    try {
      await sendEmail({
        to: email,
        subject: "You're invited to join the LMS",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
            <h2>You've been invited</h2>
            <p>
              You've been invited to join as ${role === "instructor" ? "an instructor" : "a student"}.
              Click the button below to set up your account. This link expires in 24 hours.
            </p>
            <p style="margin: 24px 0;">
              <a href="${inviteLink}"
                 style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;">
                Accept Invite
              </a>
            </p>
            <p style="color:#666;font-size:13px;">
              Or paste this link into your browser:<br />${inviteLink}
            </p>
          </div>
        `,
      });
    } catch (err) {
      emailSent = false;
      console.error("Failed to send invite email:", err.message);
    }

    res.status(201).json({
      success: true,
      message: emailSent
        ? "Invite created and emailed"
        : "Invite created, but the email failed to send - share the link manually",
      invite,
      inviteLink,
      emailSent,
    });
  }
);