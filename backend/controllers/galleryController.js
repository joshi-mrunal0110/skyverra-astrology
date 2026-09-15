const pool = require("../config/db");
const fs = require("fs");
const path = require("path");

// ======================================================
// GET ALL GALLERY IMAGES
// PUBLIC
// ======================================================

const getGalleryImages = async (req, res) => {
  try {
    const [images] = await pool.query(
      `
      SELECT
        id,
        image_url,
        image_name,
        alt_text,
        created_at
      FROM gallery_images
      ORDER BY created_at DESC, id DESC
      `
    );

    return res.status(200).json({
      success: true,
      images,
    });
  } catch (error) {
    console.error("GET GALLERY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching gallery images.",
    });
  }
};

// ======================================================
// ADD IMAGE
// ADMIN
// ======================================================

const addGalleryImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select an image to upload.",
      });
    }

    const altText =
      req.body.altText?.trim() ||
      "Freya Soul Star Galaxy";

    // Path exposed through Express static route
    const imageUrl = `/uploads/gallery/${req.file.filename}`;

    const [result] = await pool.query(
      `
      INSERT INTO gallery_images
      (
        image_url,
        image_name,
        alt_text
      )
      VALUES (?, ?, ?)
      `,
      [
        imageUrl,
        req.file.originalname,
        altText,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Gallery image added successfully.",

      image: {
        id: result.insertId,
        image_url: imageUrl,
        image_name: req.file.originalname,
        alt_text: altText,
      },
    });
  } catch (error) {
    console.error("ADD GALLERY ERROR:", error);

    // Remove uploaded file if DB operation fails
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (fileError) {
        console.error(
          "FAILED TO REMOVE UNUSED IMAGE:",
          fileError
        );
      }
    }

    return res.status(500).json({
      success: false,
      message: "Server error while adding gallery image.",
    });
  }
};

// ======================================================
// DELETE IMAGE
// ADMIN
// ======================================================

const deleteGalleryImage = async (req, res) => {
  try {
    const { id } = req.params;

    // Get image first so we know which file to remove
    const [images] = await pool.query(
      `
      SELECT id, image_url
      FROM gallery_images
      WHERE id = ?
      LIMIT 1
      `,
      [id]
    );

    if (images.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Gallery image not found.",
      });
    }

    const image = images[0];

    // Delete DB record
    await pool.query(
      `
      DELETE FROM gallery_images
      WHERE id = ?
      `,
      [id]
    );

    // Remove physical image
    if (image.image_url) {
      const relativePath = image.image_url.replace(
        /^\/+/,
        ""
      );

      const filePath = path.join(
        __dirname,
        "..",
        relativePath
      );

      if (fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch (fileError) {
          console.error(
            "DELETE IMAGE FILE ERROR:",
            fileError
          );
        }
      }
    }

    return res.status(200).json({
      success: true,
      message: "Gallery image removed successfully.",
    });
  } catch (error) {
    console.error("DELETE GALLERY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while removing gallery image.",
    });
  }
};

module.exports = {
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
};