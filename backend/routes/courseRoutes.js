import express from "express";

import {
  addCourse,
  updateCourse,
  deleteCourse,
  getAllCourses,
  getCourseByName,
} from "../controllers/courseController.js";

import { protect } from "../middlewares/authMiddleware.js";

const courseRoutes = express.Router();

// Public routes
courseRoutes.get("/", getAllCourses);

courseRoutes.get("/name/:courseName", getCourseByName);

// Protected routes
courseRoutes.post("/", protect, addCourse);

courseRoutes.put("/:id", protect, updateCourse);

courseRoutes.delete("/:id", protect, deleteCourse);

export default courseRoutes;
