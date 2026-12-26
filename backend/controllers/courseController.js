import Course from "../models/Course.js";

const isHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
};

// 1. ADD COURSE
export const addCourse = async (req, res) => {
  try {
    const { courseName, description, imageUrl } = req.body;

    if (typeof courseName !== "string" || !courseName.trim()) {
      return res.status(400).json({ success: false, message: "Course name is required." });
    }
    if (courseName.trim().length < 2 || courseName.trim().length > 100) {
      return res.status(400).json({ success: false, message: "Course name must be between 2 and 100 characters." });
    }
    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({ success: false, message: "Description must be a string." });
    }
    if (description && description.trim().length > 1000) {
      return res.status(400).json({ success: false, message: "Description cannot exceed 1000 characters." });
    }
    if (imageUrl !== undefined && (typeof imageUrl !== "string" || (imageUrl.trim() && !isHttpUrl(imageUrl.trim())))) {
      return res.status(400).json({ success: false, message: "Please provide a valid image URL." });
    }

    const normalizedCourseName = courseName.trim();
    const existingCourse = await Course.findOne({ courseName: normalizedCourseName });
    if (existingCourse) {
      return res.status(409).json({ success: false, message: "Course already exists." });
    }

    const course = await Course.create({
      courseName: normalizedCourseName,
      description: description ? description.trim() : "",
      imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
    });

    return res.status(201).json({ success: true, message: "Course added successfully.", course });
  } catch (error) {
    console.error("Add Course Error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Course already exists." });
    }
    return res.status(500).json({ success: false, message: "Unable to add course.", error: error.message });
  }
};

// 2. UPDATE COURSE
export const updateCourse = async (req, res) => {
  try {
    const { courseName, description, imageUrl } = req.body;
    const updateData = {};

    if (courseName !== undefined) {
      if (typeof courseName !== "string" || !courseName.trim() || courseName.trim().length < 2 || courseName.trim().length > 100) {
        return res.status(400).json({ success: false, message: "Course name must be between 2 and 100 characters." });
      }
      updateData.courseName = courseName.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string" || description.trim().length > 1000) {
        return res.status(400).json({ success: false, message: "Description must be a string of at most 1000 characters." });
      }
      updateData.description = description.trim();
    }
    if (imageUrl !== undefined) {
      if (typeof imageUrl !== "string" || (imageUrl.trim() && !isHttpUrl(imageUrl.trim()))) {
        return res.status(400).json({ success: false, message: "Please provide a valid image URL." });
      }
      updateData.imageUrl = imageUrl.trim();
    }
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: "Please provide course details to update." });
    }

    const course = await Course.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    return res.status(200).json({ success: true, message: "Course updated successfully.", course });
  } catch (error) {
    console.error("Update Course Error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Course already exists." });
    }
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid course ID." });
    }
    return res.status(500).json({ success: false, message: "Unable to update course.", error: error.message });
  }
};

// 3. DELETE COURSE
export const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    return res.status(200).json({ success: true, message: "Course deleted successfully." });
  } catch (error) {
    console.error("Delete Course Error:", error);
    if (error.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid course ID." });
    }
    return res.status(500).json({ success: false, message: "Unable to delete course.", error: error.message });
  }
};

// 4. GET ALL COURSES
export const getAllCourses = async (_req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: courses.length, courses });
  } catch (error) {
    console.error("Get Courses Error:", error);
    return res.status(500).json({ success: false, message: "Unable to get courses.", error: error.message });
  }
};

// 5. GET SINGLE COURSE BY COURSE NAME
export const getCourseByName = async (req, res) => {
  try {
    const course = await Course.findOne({ courseName: req.params.courseName.trim() });
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found." });
    }
    return res.status(200).json({ success: true, course });
  } catch (error) {
    console.error("Get Course Error:", error);
    return res.status(500).json({ success: false, message: "Unable to get course.", error: error.message });
  }
};
