const express = require("express");

const {
  createEnrollment,
  getMyEnrollments,
  getAllEnrollments,
  approveEnrollment,
  rejectEnrollment,
  getCourseContent,
} = require("../controllers/enrollmentController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================================
// USER
// ======================================================

router.post(
  "/",
  authenticateToken,
  createEnrollment
);

router.get(
  "/my",
  authenticateToken,
  getMyEnrollments
);

router.get(
  "/course/:courseId/content",
  authenticateToken,
  getCourseContent
);

// ======================================================
// ADMIN
// ======================================================

router.get(
  "/",
  authenticateToken,
  requireAdmin,
  getAllEnrollments
);

router.put(
  "/:id/approve",
  authenticateToken,
  requireAdmin,
  approveEnrollment
);

router.put(
  "/:id/reject",
  authenticateToken,
  requireAdmin,
  rejectEnrollment
);

module.exports = router;