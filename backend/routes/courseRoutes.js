import express from "express";

import {
  addCourse,
  updateCourse,
  deleteCourse,
  getAllCourses,
  getCourseByName,
} from "../controllers/courseController.js";

import { protect } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCourses);

router.get("/name/:courseName", getCourseByName);

// Protected routes
router.post("/", protect, addCourse);

router.put("/:id", protect, updateCourse);

router.delete("/:id", protect, deleteCourse);

export default router;
