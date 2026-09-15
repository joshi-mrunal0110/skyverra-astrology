const pool = require("../config/db");

// ======================================================
// HELPER
// ======================================================

const getUserIdFromRequest = (req) => {
  return req.user?.id || req.user?.userId || null;
};

// ======================================================
// CREATE BOOKING - CUSTOMER
// ======================================================

const createBooking = async (req, res) => {
  let lockName = null;
  let lockAcquired = false;

  try {
    const {
      fullName,
      email,
      mobile,
      serviceId,
      service,
      bookingDate,
      bookingTime,
      message,
    } = req.body;

    // --------------------------------------------------
    // USER MUST BE LOGGED IN
    // --------------------------------------------------

    const userId = getUserIdFromRequest(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login again.",
      });
    }

    // --------------------------------------------------
    // VALIDATE REQUIRED FIELDS
    // --------------------------------------------------

    if (
      !fullName ||
      !email ||
      !mobile ||
      !serviceId ||
      !service ||
      !bookingDate ||
      !bookingTime
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all required fields.",
      });
    }

    // --------------------------------------------------
    // VALIDATE DATE FORMAT
    // Expected: YYYY-MM-DD
    // --------------------------------------------------

    if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date.",
      });
    }

    // --------------------------------------------------
    // VALIDATE TIME FORMAT
    // Expected: HH:mm:ss
    // --------------------------------------------------

    if (!/^\d{2}:\d{2}:\d{2}$/.test(bookingTime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking time.",
      });
    }

    // --------------------------------------------------
    // CHECK WHETHER DATE/TIME IS IN THE PAST
    // --------------------------------------------------

    const [pastCheck] = await pool.query(
      `
      SELECT
        STR_TO_DATE(
          CONCAT(?, ' ', ?),
          '%Y-%m-%d %H:%i:%s'
        ) <= NOW() AS isPast
      `,
      [bookingDate, bookingTime]
    );

    if (Number(pastCheck[0].isPast) === 1) {
      return res.status(400).json({
        success: false,
        message:
          "This date and time has already passed. Please select a future slot.",
      });
    }

    // --------------------------------------------------
    // CREATE A UNIQUE LOCK FOR THIS DATE + TIME
    //
    // This prevents two users from booking the same slot
    // at exactly the same time.
    // --------------------------------------------------

    lockName = `booking_slot_${bookingDate}_${bookingTime}`;

    const [lockResult] = await pool.query(
      `SELECT GET_LOCK(?, 10) AS acquired`,
      [lockName]
    );

    if (Number(lockResult[0].acquired) !== 1) {
      return res.status(409).json({
        success: false,
        message:
          "This slot is currently being booked. Please select another slot.",
      });
    }

    lockAcquired = true;

    // --------------------------------------------------
    // CHECK SLOT AGAIN AFTER LOCK
    // --------------------------------------------------

    const [existingBooking] = await pool.query(
      `
      SELECT id
      FROM bookings
      WHERE booking_date = ?
      AND booking_time = ?
      AND status IN ('pending', 'confirmed')
      LIMIT 1
      `,
      [bookingDate, bookingTime]
    );

    if (existingBooking.length > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This session time is already booked. Please select another time.",
      });
    }

    // --------------------------------------------------
    // INSERT BOOKING
    // --------------------------------------------------

    const [result] = await pool.query(
      `
      INSERT INTO bookings
      (
        user_id,
        full_name,
        email,
        mobile,
        service_id,
        service,
        booking_date,
        booking_time,
        message,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')
      `,
      [
        userId,
        fullName.trim(),
        email.trim(),
        mobile.trim(),
        serviceId.trim(),
        service.trim(),
        bookingDate,
        bookingTime,
        message?.trim() || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message:
        "Your session booking has been submitted successfully. It is currently pending confirmation.",

      bookingId: result.insertId,

      booking: {
        id: result.insertId,
        userId,
        fullName: fullName.trim(),
        email: email.trim(),
        mobile: mobile.trim(),

        // IMPORTANT:
        // Save serviceId so paymentController can determine
        // the correct service price.
        serviceId: serviceId.trim(),

        service: service.trim(),
        bookingDate,
        bookingTime,
        message: message?.trim() || null,
        status: "pending",
      },
    });
  } catch (error) {
    console.error("CREATE BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating your booking.",
    });
  } finally {
    // --------------------------------------------------
    // ALWAYS RELEASE MYSQL SLOT LOCK
    // --------------------------------------------------

    if (lockAcquired && lockName) {
      try {
        await pool.query(`SELECT RELEASE_LOCK(?)`, [lockName]);
      } catch (lockError) {
        console.error("RELEASE BOOKING LOCK ERROR:", lockError);
      }
    }
  }
};

// ======================================================
// GET MY BOOKINGS - CUSTOMER
// ======================================================

const getMyBookings = async (req, res) => {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const [bookings] = await pool.query(
      `
      SELECT
        id,
        user_id,
        full_name,
        email,
        mobile,
        service_id,
        service,

        DATE_FORMAT(
          booking_date,
          '%Y-%m-%d'
        ) AS booking_date,

        TIME_FORMAT(
          booking_time,
          '%H:%i:%s'
        ) AS booking_time,

        message,
        status,
        created_at

      FROM bookings

      WHERE user_id = ?

      ORDER BY
        booking_date DESC,
        booking_time DESC,
        created_at DESC
      `,
      [userId]
    );

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error("GET MY BOOKINGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching your bookings.",
    });
  }
};

// ======================================================
// GET ALL BOOKINGS - ADMIN
// ======================================================

const getAllBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `
      SELECT
        id,
        user_id,
        full_name,
        email,
        mobile,
        service_id,
        service,

        DATE_FORMAT(
          booking_date,
          '%Y-%m-%d'
        ) AS booking_date,

        TIME_FORMAT(
          booking_time,
          '%H:%i:%s'
        ) AS booking_time,

        message,
        status,
        created_at

      FROM bookings

      ORDER BY
        CASE
          WHEN status = 'pending' THEN 1
          WHEN status = 'confirmed' THEN 2
          WHEN status = 'cancelled' THEN 3
          ELSE 4
        END,

        booking_date ASC,
        booking_time ASC
      `
    );

    return res.status(200).json({
      success: true,
      bookings,
    });
  } catch (error) {
    console.error("GET BOOKINGS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching bookings.",
    });
  }
};

// ======================================================
// GET BOOKING SUMMARY - ADMIN
// ======================================================

const getBookingSummary = async (req, res) => {
  try {
    const [counts] = await pool.query(
      `
      SELECT
        COUNT(*) AS totalBookings,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'pending' THEN 1
              ELSE 0
            END
          ),
          0
        ) AS pendingBookings,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'confirmed' THEN 1
              ELSE 0
            END
          ),
          0
        ) AS confirmedBookings,

        COALESCE(
          SUM(
            CASE
              WHEN status = 'cancelled' THEN 1
              ELSE 0
            END
          ),
          0
        ) AS cancelledBookings

      FROM bookings
      `
    );

    const [recentBookings] = await pool.query(
      `
      SELECT
        id,
        user_id,
        full_name,
        email,
        service_id,
        service,

        DATE_FORMAT(
          booking_date,
          '%Y-%m-%d'
        ) AS booking_date,

        TIME_FORMAT(
          booking_time,
          '%H:%i:%s'
        ) AS booking_time,

        status,
        created_at

      FROM bookings

      ORDER BY created_at DESC

      LIMIT 5
      `
    );

    return res.status(200).json({
      success: true,

      stats: {
        totalBookings: Number(counts[0].totalBookings) || 0,

        pendingBookings:
          Number(counts[0].pendingBookings) || 0,

        confirmedBookings:
          Number(counts[0].confirmedBookings) || 0,

        cancelledBookings:
          Number(counts[0].cancelledBookings) || 0,
      },

      recentBookings,
    });
  } catch (error) {
    console.error("GET BOOKING SUMMARY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching booking summary.",
    });
  }
};

// ======================================================
// CONFIRM BOOKING - ADMIN
// ======================================================

const confirmBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      `
      UPDATE bookings

      SET status = 'confirmed'

      WHERE id = ?
      AND status = 'pending'
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Booking not found or it has already been processed.",
      });
    }

    // Get updated booking
    const [updatedBooking] = await pool.query(
      `
      SELECT
        id,
        user_id,
        full_name,
        email,
        mobile,
        service_id,
        service,

        DATE_FORMAT(
          booking_date,
          '%Y-%m-%d'
        ) AS booking_date,

        TIME_FORMAT(
          booking_time,
          '%H:%i:%s'
        ) AS booking_time,

        message,
        status,
        created_at

      FROM bookings

      WHERE id = ?
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Booking confirmed successfully.",
      booking: updatedBooking[0],
    });
  } catch (error) {
    console.error("CONFIRM BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while confirming booking.",
    });
  }
};

// ======================================================
// CANCEL BOOKING - ADMIN
// ======================================================

const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      `
      UPDATE bookings

      SET status = 'cancelled'

      WHERE id = ?
      AND status = 'pending'
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Booking not found or it has already been processed.",
      });
    }

    const [updatedBooking] = await pool.query(
      `
      SELECT
        id,
        user_id,
        full_name,
        email,
        mobile,
        service_id,
        service,

        DATE_FORMAT(
          booking_date,
          '%Y-%m-%d'
        ) AS booking_date,

        TIME_FORMAT(
          booking_time,
          '%H:%i:%s'
        ) AS booking_time,

        message,
        status,
        created_at

      FROM bookings

      WHERE id = ?
      `,
      [id]
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully.",
      booking: updatedBooking[0],
    });
  } catch (error) {
    console.error("CANCEL BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling booking.",
    });
  }
};

// ======================================================
// EXPORTS
// ======================================================

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingSummary,
  confirmBooking,
  cancelBooking,
};