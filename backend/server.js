const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");

const bookingRoutes = require("./routes/bookingRoutes");

const studentRoutes = require("./routes/studentRoutes");

const enrollmentRoutes = require("./routes/enrollmentRoutes");

const galleryRoutes = require("./routes/galleryRoutes");

const paymentRoutes = require("./routes/paymentRoutes");

const app = express();


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());


// ==========================================
// ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

app.use("/api/bookings", bookingRoutes);

app.use("/api/student", studentRoutes);

app.use("/api/enrollments", enrollmentRoutes);

app.use("/api/gallery", galleryRoutes);

app.use("/api/payments", paymentRoutes);

app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);


// ==========================================
// HOME TEST
// ==========================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Freya Soul Star Galaxy Backend is running",
  });
});



// ==========================================
// SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});