import bcrypt from "bcryptjs";
import User from "../models/User.js";

import {
  generateOTP,
  hashOTP,
  verifyOTP,
  getOTPExpiry,
} from "../utils/generateOTP.js";

import { generateToken } from "../utils/generateToken.js";

import { sendOTPEmail } from "../utils/sendEmail.js";

const SALT_ROUNDS = 12;

// Helper: Remove sensitive information
const getSafeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
});

// Helper: Generate and save OTP
const createAndSendOTP = async (user, purpose) => {
  const otp = generateOTP();

  user.otpHash = hashOTP(otp);
  user.otpPurpose = purpose;
  user.otpExpiresAt = getOTPExpiry();

  await user.save();

  await sendOTPEmail(user.email, otp, purpose);
};

// 1. SIGNUP
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be 8 characters long.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    await createAndSendOTP(user, "EMAIL_VERIFICATION");

    return res.status(201).json({
      success: true,
      message: "Signup successful. Please verify your email.",
    });
  } catch (error) {
    console.error("Signup Error:", error);

    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// 2. VERIFY EMAIL
export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+otpHash +otpExpiresAt");

    if (!user || user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification request.",
      });
    }

    if (
      user.otpPurpose !== "EMAIL_VERIFICATION" ||
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt.getTime() <= Date.now() ||
      !verifyOTP(otp, user.otpHash)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    user.isEmailVerified = true;

    user.otpHash = null;
    user.otpPurpose = null;
    user.otpExpiresAt = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now login.",
    });
  } catch (error) {
    console.error("Verify Email Error:", error);

    return res.status(500).json({
      success: false,
      message: "Email verification failed.",
      error: error.message,
    });
  }
};

// 3. RESEND OTP
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user || user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: "Unable to resend OTP.",
      });
    }

    await createAndSendOTP(user, "EMAIL_VERIFICATION");

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send OTP.",
      error: error.message,
    });
  }
};

// 4. LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: getSafeUser(user),
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed.",
      error: error.message,
    });
  }
};

// 5. LOGOUT
export const logout = async (req, res) => {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });

    return res.status(200).json({
      success: true,
      message: "Logout successful.",
    });
  } catch (error) {
    console.error("Logout Error:", error);

    return res.status(500).json({
      success: false,
      message: "Logout failed.",
      error: error.message,
    });
  }
};

// 6. FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    // Generic response prevents account enumeration.
    if (user && user.isEmailVerified) {
      await createAndSendOTP(user, "PASSWORD_RESET");
    }

    return res.status(200).json({
      success: true,
      message: "If the account exists, a password reset OTP has been sent.",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process password reset request.",
      error: error.message,
    });
  }
};

// 7. RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required.",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+otpHash +otpExpiresAt");
      console.log(!user)
      console.log(!user.isEmailVerified)
      console.log(user.otpPurpose !== "PASSWORD_RESET")
      console.log(!user.otpHash)
      console.log(!user.otpExpiresAt)
      console.log(user.otpExpiresAt.getTime() <= Date.now())
      console.log(!verifyOTP(otp, user.otpHash))
    if (
      !user ||
      !user.isEmailVerified ||
      user.otpPurpose !== "PASSWORD_RESET" ||
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt.getTime() <= Date.now() ||
      !verifyOTP(otp, user.otpHash)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP.",
      });
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);

    user.otpHash = undefined;
    user.otpPurpose = undefined;
    user.otpExpiresAt = undefined;

    user.tokenVersion += 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successful. Please login again.",
    });
  } catch (error) {
    console.error("Reset Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Password reset failed.",
      error: error.message,
    });
  }
};

// 8. CHANGE PASSWORD
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required.",
      });
    }

    if (
      typeof newPassword !== "string" ||
      newPassword.length < 8 ||
      newPassword.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "New password must be between 8 and 72 characters.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    const isMatch = await bcrypt.compare(currentPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different.",
      });
    }

    user.password = await bcrypt.hash(newPassword, SALT_ROUNDS);

    user.tokenVersion += 1;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please login again.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);

    return res.status(500).json({
      success: false,
      message: "Password change failed.",
      error: error.message,
    });
  }
};

// 9. GET CURRENT USER
export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: getSafeUser(req.user),
  });
};