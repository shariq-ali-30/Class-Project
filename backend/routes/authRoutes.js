import express from "express";

import {
  signup,
  verifyEmail,
  resendOTP,
  login,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
} from "../controllers/authController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/signup", signup);

router.post("/verify-email", verifyEmail);

router.post("/resend-otp", resendOTP);

router.post("/login", login);

router.post("/forgot-password", forgotPassword);

router.post("/reset-password", resetPassword);

// Protected routes
router.post("/logout", protect, logout);

router.patch("/change-password", protect, changePassword);

router.get("/me", protect, getMe);

export default router;