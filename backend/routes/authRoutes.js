const express = require("express");

const {
  register,
  login,
} = require("../controllers/authController");

const router = express.Router();


// Register
router.post("/register", register);


// Login
router.post("/login", login);


// Test
router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Auth route working",
  });
});


module.exports = router;