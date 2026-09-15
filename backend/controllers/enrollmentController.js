const pool = require("../config/db");

// ======================================================
// CREATE ENROLLMENT REQUEST
// ======================================================

const createEnrollment = async (req, res) => {
  try {
    const userId = req.user?.id;

    const {
      courseId,
      courseTitle,
      coursePrice,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

    if (!courseId || !courseTitle) {
      return res.status(400).json({
        success: false,
        message: "Course information is required.",
      });
    }

    // Check whether user already has this course
    const [existing] = await pool.query(
      `
      SELECT id, status
      FROM course_enrollments
      WHERE user_id = ?
        AND course_id = ?
      LIMIT 1
      `,
      [userId, courseId]
    );

    if (existing.length > 0) {
      const enrollment = existing[0];

      if (enrollment.status === "approved") {
        return res.status(409).json({
          success: false,
          message:
            "You are already enrolled in this course.",
        });
      }

      if (enrollment.status === "pending") {
        return res.status(409).json({
          success: false,
          message:
            "Your enrollment request is already pending.",
        });
      }

      // If previously rejected, allow another request
      const [result] = await pool.query(
        `
        UPDATE course_enrollments
        SET
          course_title = ?,
          course_price = ?,
          status = 'pending',
          requested_at = CURRENT_TIMESTAMP,
          approved_at = NULL
        WHERE id = ?
        `,
        [
          courseTitle,
          Number(coursePrice) || 0,
          enrollment.id,
        ]
      );

      return res.status(200).json({
        success: true,
        message:
          "Your course enrollment request has been submitted again.",
        enrollmentId: enrollment.id,
      });
    }

    const [result] = await pool.query(
      `
      INSERT INTO course_enrollments
      (
        user_id,
        course_id,
        course_title,
        course_price,
        status
      )
      VALUES (?, ?, ?, ?, 'pending')
      `,
      [
        userId,
        courseId,
        courseTitle,
        Number(coursePrice) || 0,
      ]
    );

    return res.status(201).json({
      success: true,
      message:
        "Your course enrollment request has been submitted successfully.",
      enrollmentId: result.insertId,
    });
  } catch (error) {
    console.error(
      "CREATE ENROLLMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while creating enrollment request.",
    });
  }
};

// ======================================================
// GET CURRENT USER ENROLLMENTS
// ======================================================

const getMyEnrollments = async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

    const [enrollments] = await pool.query(
      `
      SELECT
        ce.id,
        ce.course_id,
        ce.course_title,
        ce.course_price,
        ce.status,
        ce.requested_at,
        ce.approved_at,
        ce.created_at,

        CASE
          WHEN EXISTS (
            SELECT 1
            FROM payments p
            WHERE p.enrollment_id = ce.id
              AND p.user_id = ce.user_id
              AND p.payment_type = 'course'
              AND p.status = 'paid'
          )
          THEN 1
          ELSE 0
        END AS is_paid

      FROM course_enrollments ce

      WHERE ce.user_id = ?

      ORDER BY ce.created_at DESC
      `,
      [userId]
    );

    const formattedEnrollments =
      enrollments.map((enrollment) => ({
        ...enrollment,

        isPaid:
          Boolean(enrollment.is_paid),
      }));

    return res.status(200).json({
      success: true,
      enrollments: formattedEnrollments,
    });
  } catch (error) {
    console.error(
      "Get my enrollments error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your enrollments.",
      error:
        process.env.NODE_ENV === "development"
          ? error.message
          : undefined,
    });
  }
};
// ======================================================
// GET ALL ENROLLMENTS - ADMIN
// ======================================================

const getAllEnrollments = async (req, res) => {
  try {
    const [enrollments] = await pool.query(
      `
      SELECT
        ce.id,
        ce.user_id,
        ce.course_id,
        ce.course_title,
        ce.course_price,
        ce.status,
        ce.requested_at,
        ce.approved_at,

        u.full_name,
        u.email

      FROM course_enrollments ce

      INNER JOIN users u
        ON ce.user_id = u.id

      ORDER BY
        CASE
          WHEN ce.status = 'pending' THEN 1
          WHEN ce.status = 'approved' THEN 2
          WHEN ce.status = 'rejected' THEN 3
          ELSE 4
        END,
        ce.requested_at DESC
      `
    );

    return res.status(200).json({
      success: true,
      enrollments,
    });
  } catch (error) {
    console.error(
      "GET ALL ENROLLMENTS ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching course enrollments.",
    });
  }
};

// ======================================================
// APPROVE ENROLLMENT
// ======================================================

const approveEnrollment = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      `
      UPDATE course_enrollments
      SET
        status = 'approved',
        approved_at = CURRENT_TIMESTAMP
      WHERE id = ?
        AND status = 'pending'
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Enrollment not found or already processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Course enrollment approved successfully.",
    });
  } catch (error) {
    console.error(
      "APPROVE ENROLLMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while approving enrollment.",
    });
  }
};

// ======================================================
// REJECT ENROLLMENT
// ======================================================

const rejectEnrollment = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      `
      UPDATE course_enrollments
      SET status = 'rejected'
      WHERE id = ?
        AND status = 'pending'
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Enrollment not found or already processed.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Course enrollment rejected.",
    });
  } catch (error) {
    console.error(
      "REJECT ENROLLMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while rejecting enrollment.",
    });
  }
};

// ======================================================
// GET APPROVED COURSE CONTENT
// ======================================================

const getCourseContent = async (req, res) => {
  try {
    const userId = req.user?.id;
    const { courseId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

    if (!courseId) {
      return res.status(400).json({
        success: false,
        message: "Course ID is required.",
      });
    }

    // IMPORTANT:
    // Student must be approved before content is returned.

    const [enrollment] = await pool.query(
      `
      SELECT id
      FROM course_enrollments
      WHERE user_id = ?
        AND course_id = ?
        AND status = 'approved'
      LIMIT 1
      `,
      [userId, courseId]
    );

    if (enrollment.length === 0) {
      return res.status(403).json({
        success: false,
        message:
          "You do not have access to this course yet.",
      });
    }

    const [content] = await pool.query(
      `
      SELECT
        id,
        course_id,
        module_title,
        lesson_title,
        lesson_description,
        youtube_video_id,
        lesson_order
      FROM course_content
      WHERE course_id = ?
      ORDER BY lesson_order ASC, id ASC
      `,
      [courseId]
    );

    return res.status(200).json({
      success: true,
      content,
    });
  } catch (error) {
    console.error(
      "GET COURSE CONTENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching course content.",
    });
  }
};

module.exports = {
  createEnrollment,
  getMyEnrollments,
  getAllEnrollments,
  approveEnrollment,
  rejectEnrollment,
  getCourseContent,
};