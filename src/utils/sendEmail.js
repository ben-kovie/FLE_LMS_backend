import nodemailer from "nodemailer";

// Generic SMTP transporter - this works with ANY SMTP provider (Gmail,
// SendGrid, Mailgun, Postmark, Amazon SES, your school's own mail server,
// etc). Nothing here is Gmail-specific; only the .env values change when
// you swap providers later.
//
// Required .env values:
//   EMAIL_HOST     e.g. smtp.gmail.com
//   EMAIL_PORT     e.g. 587  (587 = STARTTLS, 465 = implicit TLS)
//   EMAIL_USER     the account/API-key username you authenticate with
//   EMAIL_PASS     the account/API-key password (an App Password for Gmail)
//   EMAIL_FROM     what recipients see as the sender, e.g. "LMS <no-reply@yourapp.com>"
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465, // true for port 465, false for 587
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Sends an email. Throws if it fails - callers decide whether that should
// block the request (e.g. "resend verification email") or just be logged
// (e.g. a background notification that shouldn't block the main action).
export const sendEmail = async ({ to, subject, html }) => {
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to,
    subject,
    html,
  });
};

export default sendEmail;
