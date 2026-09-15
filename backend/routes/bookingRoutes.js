const express = require("express");

const {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingSummary,
  confirmBooking,
  cancelBooking,
} = require("../controllers/bookingController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================================
// CUSTOMER
// ======================================================

// ------------------------------------------------------
// Create new session booking
// ------------------------------------------------------

router.post(
  "/",
  authenticateToken,
  createBooking
);

// ------------------------------------------------------
// Get logged-in user's bookings
// ------------------------------------------------------

router.get(
  "/my",
  authenticateToken,
  getMyBookings
);

// ======================================================
// ADMIN
// ======================================================

// ------------------------------------------------------
// Booking summary
// ------------------------------------------------------

router.get(
  "/summary",
  authenticateToken,
  requireAdmin,
  getBookingSummary
);

// ------------------------------------------------------
// All bookings
// ------------------------------------------------------

router.get(
  "/",
  authenticateToken,
  requireAdmin,
  getAllBookings
);

// ------------------------------------------------------
// Confirm booking
// ------------------------------------------------------

router.put(
  "/:id/confirm",
  authenticateToken,
  requireAdmin,
  confirmBooking
);

// ------------------------------------------------------
// Cancel booking
// ------------------------------------------------------

router.put(
  "/:id/cancel",
  authenticateToken,
  requireAdmin,
  cancelBooking
);

module.exports = router;