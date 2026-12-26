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
  const productName = "CourseSpace";
  const subject = isVerification
    ? "Your CourseSpace email verification code"
    : "Your CourseSpace password reset code";
  const heading = isVerification ? "Verify your email address" : "Reset your password";
  const intro = isVerification
    ? "Welcome to CourseSpace. Enter the secure code below to verify your email address and activate your learning account."
    : "We received a request to reset the password for your CourseSpace account. Use the secure code below to continue.";
  const expiryMinutes = Number(process.env.OTP_EXPIRES_MINUTES || 5);
  const safeOtp = String(otp).replace(/\D/g, "");
  const previewText = isVerification
    ? "Your CourseSpace verification code is ready."
    : "Your CourseSpace password reset code is ready.";

  const text = [
    productName,
    heading,
    "",
    intro,
    "",
    "Your one-time code: " + safeOtp,
    "This code expires in " + expiryMinutes + " minutes and can only be used once.",
    "",
    "If you did not request this, you can safely ignore this email.",
    "Please do not share this code with anyone.",
    "",
    "The CourseSpace team",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background:#f3f6fb;font-family:Arial,Helvetica,sans-serif;color:#172642;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${previewText}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f6fb;padding:34px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e3eaf4;border-radius:14px;overflow:hidden;">
        <tr><td style="padding:25px 34px;background:#ffffff;border-bottom:1px solid #edf1f7;">
          <table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
            <td valign="middle" style="padding-right:10px;"><div style="width:34px;height:34px;line-height:34px;text-align:center;border-radius:9px;background:#315eaa;color:#ffffff;font-size:20px;font-weight:bold;">C</div></td>
            <td valign="middle"><span style="font-size:19px;line-height:24px;font-weight:700;letter-spacing:-.4px;color:#102044;">CourseSpace</span><div style="margin-top:2px;font-size:9px;line-height:13px;font-weight:bold;letter-spacing:1.5px;color:#7890b2;">DISCOVER · LEARN · GROW</div></td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:36px 34px 31px;">
          <div style="display:inline-block;padding:6px 10px;border-radius:5px;background:#edf3fc;color:#315eaa;font-size:9px;line-height:12px;font-weight:bold;letter-spacing:1.25px;">ACCOUNT SECURITY</div>
          <h1 style="margin:17px 0 11px;font-size:25px;line-height:32px;letter-spacing:-.55px;color:#102044;">${heading}</h1>
          <p style="margin:0;color:#64738b;font-size:14px;line-height:23px;">${intro}</p>
          <div style="margin:27px 0 22px;padding:22px 16px 20px;text-align:center;border:1px solid #e3ebf6;border-radius:10px;background:#f8faff;">
            <div style="margin-bottom:12px;color:#6d7e98;font-size:10px;line-height:14px;font-weight:bold;letter-spacing:1.5px;">YOUR ONE-TIME CODE</div>
            <div style="color:#244f91;font-size:33px;line-height:42px;font-weight:bold;letter-spacing:9px;padding-left:9px;">${safeOtp}</div>
            <div style="margin-top:12px;color:#8190a6;font-size:11px;line-height:17px;">Expires in ${expiryMinutes} minutes</div>
          </div>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 20px;"><tr>
            <td width="22" valign="top" style="padding:1px 8px 0 0;color:#315eaa;font-size:14px;">&#9432;</td>
            <td style="color:#748198;font-size:12px;line-height:19px;">For your security, this code can only be used once. Never share it with anyone, including someone claiming to be from CourseSpace.</td>
          </tr></table>
          <p style="margin:0;color:#7b879b;font-size:12px;line-height:19px;">If you did not request this ${isVerification ? "verification" : "password reset"}, you can safely ignore this email. Your account will remain secure.</p>
          <p style="margin:26px 0 0;color:#334766;font-size:13px;line-height:20px;font-weight:bold;">The CourseSpace team</p>
        </td></tr>
        <tr><td style="padding:18px 34px;background:#f8faff;border-top:1px solid #edf1f7;">
          <p style="margin:0;color:#8a96a8;font-size:10px;line-height:17px;">You are receiving this message because an account action was requested using this email address.</p>
          <p style="margin:5px 0 0;color:#a1aaba;font-size:10px;line-height:16px;">© ${new Date().getFullYear()} CourseSpace. Learn something meaningful, every day.</p>
        </td></tr>
      </table>
      <p style="margin:15px 0 0;color:#9ba6b7;font-size:10px;line-height:16px;">This is an automated message. Please do not reply to this email.</p>
    </td></tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"CourseSpace" <${process.env.EMAIL_USER}>`,
    to: email,
    subject,
    text,
    html,
  });
};
