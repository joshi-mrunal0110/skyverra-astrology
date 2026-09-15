const pool = require("../config/db");

// ======================================================
// GET AVAILABLE COURSES
// ======================================================

const getAvailableCourses = async (req, res) => {
  try {
    const userId = req.user.id;

    const [courses] = await pool.query(
      `
      SELECT
        c.id,
        c.title,
        c.description,
        c.price,
        c.status,

        ce.enrollment_status

      FROM courses c

      LEFT JOIN course_enrollments ce
        ON c.id = ce.course_id
        AND ce.user_id = ?

      WHERE c.status = 'active'

      ORDER BY c.created_at DESC
      `,
      [userId]
    );

    return res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error(
      "GET AVAILABLE COURSES ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Server error while fetching courses.",
    });
  }
};

// ======================================================
// COURSE BOOKING / ENROLLMENT
// ======================================================

const enrollInCourse = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    // -----------------------------------------------
    // CHECK COURSE
    // -----------------------------------------------

    const [courses] = await pool.query(
      `
      SELECT id, title
      FROM courses
      WHERE id = ?
      AND status = 'active'
      `,
      [courseId]
    );

    if (courses.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Course not found or is currently unavailable.",
      });
    }

    // -----------------------------------------------
    // CHECK EXISTING ENROLLMENT
    // -----------------------------------------------

    const [existing] = await pool.query(
      `
      SELECT
        id,
        enrollment_status
      FROM course_enrollments
      WHERE user_id = ?
      AND course_id = ?
      `,
      [userId, courseId]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: `You have already requested this course. Current status: ${existing[0].enrollment_status}.`,
      });
    }

    // -----------------------------------------------
    // CREATE ENROLLMENT
    // -----------------------------------------------

    const [result] = await pool.query(
      `
      INSERT INTO course_enrollments
      (
        user_id,
        course_id,
        enrollment_status
      )
      VALUES (?, ?, 'pending')
      `,
      [userId, courseId]
    );

    return res.status(201).json({
      success: true,
      message:
        "Course enrollment request submitted successfully. Please wait for admin approval.",
      enrollmentId: result.insertId,
    });
  } catch (error) {
    console.error(
      "COURSE ENROLLMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while submitting course enrollment.",
    });
  }
};

// ======================================================
// GET USER'S COURSES
// ======================================================

const getMyCourses = async (req, res) => {
  try {
    const userId = req.user.id;

    const [courses] = await pool.query(
      `
      SELECT
        ce.id AS enrollment_id,

        c.id,
        c.title,
        c.description,
        c.price,

        ce.enrollment_status,
        ce.enrolled_at

      FROM course_enrollments ce

      INNER JOIN courses c
        ON ce.course_id = c.id

      WHERE ce.user_id = ?

      ORDER BY ce.enrolled_at DESC
      `,
      [userId]
    );

    return res.status(200).json({
      success: true,
      courses,
    });
  } catch (error) {
    console.error(
      "GET MY COURSES ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Server error while fetching your courses.",
    });
  }
};

// ======================================================
// GET COURSE CONTENT
// ONLY APPROVED STUDENTS CAN ACCESS
// ======================================================

const getCourseContent = async (req, res) => {
  try {
    const userId = req.user.id;
    const { courseId } = req.params;

    // -----------------------------------------------
    // CHECK APPROVAL
    // -----------------------------------------------

    const [enrollment] = await pool.query(
      `
      SELECT
        ce.id,
        ce.enrollment_status,
        c.id AS course_id,
        c.title

      FROM course_enrollments ce

      INNER JOIN courses c
        ON ce.course_id = c.id

      WHERE ce.user_id = ?
      AND ce.course_id = ?
      `,
      [userId, courseId]
    );

    if (enrollment.length === 0) {
      return res.status(403).json({
        success: false,
        message:
          "You are not enrolled in this course.",
      });
    }

    if (
      enrollment[0].enrollment_status !==
      "approved"
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Your enrollment has not been approved by the admin yet.",
      });
    }

    // -----------------------------------------------
    // GET CONTENT
    // -----------------------------------------------

    const [content] = await pool.query(
      `
      SELECT
        id,
        title,
        content,
        content_order,
        created_at

      FROM course_content

      WHERE course_id = ?

      ORDER BY content_order ASC, id ASC
      `,
      [courseId]
    );

    return res.status(200).json({
      success: true,

      course: {
        id: enrollment[0].course_id,
        title: enrollment[0].title,
      },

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
  getAvailableCourses,
  enrollInCourse,
  getMyCourses,
  getCourseContent,
};