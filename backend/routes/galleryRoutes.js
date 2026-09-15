const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const {
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
} = require("../controllers/galleryController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================================
// UPLOAD DIRECTORY
// ======================================================

const uploadDirectory = path.join(
  __dirname,
  "..",
  "uploads",
  "gallery"
);

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, {
    recursive: true,
  });
}

// ======================================================
// MULTER STORAGE
// ======================================================

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    const extension = path.extname(
      file.originalname
    );

    const baseName = path
      .basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .toLowerCase();

    const uniqueName =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}-${baseName}${extension}`;

    callback(null, uniqueName);
  },
});

// ======================================================
// FILE FILTER
// ======================================================

const fileFilter = (req, file, callback) => {
  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.mimetype)) {
    return callback(
      new Error(
        "Only JPG, JPEG, PNG and WEBP images are allowed."
      )
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter,
});

// ======================================================
// PUBLIC
// ======================================================

router.get("/", getGalleryImages);

// ======================================================
// ADMIN - ADD
// ======================================================

router.post(
  "/",
  authenticateToken,
  requireAdmin,
  upload.single("image"),
  addGalleryImage
);

// ======================================================
// ADMIN - DELETE
// ======================================================

router.delete(
  "/:id",
  authenticateToken,
  requireAdmin,
  deleteGalleryImage
);

module.exports = router;