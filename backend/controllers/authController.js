const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

// ==========================================
// REGISTER
// ==========================================

const register = async (req, res) => {
  try {
    const {
      fullName,
      email,
      mobile,
      password,
      confirmPassword,
    } = req.body;

    // ------------------------------------------
    // Check required fields
    // ------------------------------------------

    if (
      !fullName ||
      !email ||
      !mobile ||
      !password ||
      !confirmPassword
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all fields.",
      });
    }

    // ------------------------------------------
    // Check passwords
    // ------------------------------------------

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // ------------------------------------------
    // Check existing email
    // ------------------------------------------

    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // ------------------------------------------
    // Hash password
    // ------------------------------------------

    const hashedPassword = await bcrypt.hash(password, 10);

    // ------------------------------------------
    // Insert user
    //
    // IMPORTANT:
    // Normal registration ALWAYS creates a
    // regular user.
    //
    // Admin accounts should NOT be created
    // through the public registration form.
    // ------------------------------------------

    const [result] = await pool.query(
      `INSERT INTO users
      (full_name, email, mobile, password, role)
      VALUES (?, ?, ?, ?, ?)`,
      [
        fullName,
        email,
        mobile,
        hashedPassword,
        "user",
      ]
    );

    // ------------------------------------------
    // Successful registration
    // ------------------------------------------

    return res.status(201).json({
      success: true,
      message: "Registration successful! You can now sign in.",
      userId: result.insertId,
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during registration.",
    });
  }
};


// ==========================================
// LOGIN
// ==========================================

const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    // ------------------------------------------
    // Check fields
    // ------------------------------------------

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    // ------------------------------------------
    // Find user
    //
    // IMPORTANT:
    // role is now selected from MySQL.
    // ------------------------------------------

    const [users] = await pool.query(
      `SELECT
        id,
        full_name,
        email,
        mobile,
        password,
        role
       FROM users
       WHERE email = ?`,
      [email]
    );

    // ------------------------------------------
    // User not found
    // ------------------------------------------

    if (users.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = users[0];

    // ------------------------------------------
    // Compare password
    // ------------------------------------------

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // ------------------------------------------
    // Create JWT
    //
    // The role is included in the token so
    // protected backend routes can later verify
    // whether the logged-in account is an admin
    // or normal user.
    // ------------------------------------------

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    // ------------------------------------------
    // Successful login
    // ------------------------------------------

    return res.status(200).json({
      success: true,
      message: "Login successful! Welcome back.",

      token,

      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during login.",
    });
  }
};


// ==========================================
// EXPORT
// ==========================================

module.exports = {
  register,
  login,
};