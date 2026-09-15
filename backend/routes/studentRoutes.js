const express = require("express");

const {
  authenticateToken,
  requireUser,
} = require("../middleware/authMiddleware");

const {
  getAvailableCourses,
  enrollInCourse,
  getMyCourses,
  getCourseContent,
} = require("../controllers/studentController");

const router = express.Router();

// ======================================================
// USER DASHBOARD
// ======================================================

// Available courses
router.get(
  "/courses",
  authenticateToken,
  requireUser,
  getAvailableCourses
);

// Book / enroll in course
router.post(
  "/courses/:courseId/enroll",
  authenticateToken,
  requireUser,
  enrollInCourse
);

// My courses
router.get(
  "/my-courses",
  authenticateToken,
  requireUser,
  getMyCourses
);

// Approved course content
router.get(
  "/courses/:courseId/content",
  authenticateToken,
  requireUser,
  getCourseContent
);

module.exports = router;