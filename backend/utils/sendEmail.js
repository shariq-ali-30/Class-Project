import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendOTPEmail = async (email, otp, purpose) => {
  const isVerification = purpose === "EMAIL_VERIFICATION";

  const subject = isVerification
    ? "Verify Your Email"
    : "Reset Your Password";

  const heading = isVerification
    ? "Email Verification"
    : "Password Reset";

  await transporter.sendMail({
    from: `"My App" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,

    html: `
      <div style="font-family:Arial;padding:20px">
        <h2>${heading}</h2>

        <p>Your OTP code is:</p>

        <h1 style="letter-spacing:8px;color:#2563eb">
          ${otp}
        </h1>

        <p>This OTP will expire in 5 minutes.</p>

        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
};