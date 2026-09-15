import { useEffect, useRef, useState } from "react";

import {
  Images,
  Plus,
  Trash2,
  Upload,
  X,
  RefreshCw,
  ImagePlus,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";

const GalleryManagement = () => {
  const [images, setImages] = useState([]);

  const [loading, setLoading] = useState(true);

  const [uploading, setUploading] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState(null);

  const [showUploadModal, setShowUploadModal] =
    useState(false);

  const [selectedFile, setSelectedFile] =
    useState(null);

  const [previewUrl, setPreviewUrl] =
    useState("");

  const [altText, setAltText] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const fileInputRef = useRef(null);

  // ======================================================
  // TOKEN
  // ======================================================

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  // ======================================================
  // FETCH IMAGES
  // ======================================================

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/gallery`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to load gallery images."
        );
      }

      setImages(data.images || []);
    } catch (error) {
      console.error(
        "FETCH GALLERY ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to load gallery images."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // LOAD
  // ======================================================

  useEffect(() => {
    fetchImages();
  }, []);

  // ======================================================
  // SELECT FILE
  // ======================================================

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Please select a JPG, PNG or WEBP image."
      );

      event.target.value = "";

      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Image size must be less than 5 MB."
      );

      event.target.value = "";

      return;
    }

    setError("");

    setSelectedFile(file);

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl(
      URL.createObjectURL(file)
    );
  };

  // ======================================================
  // CLOSE MODAL
  // ======================================================

  const closeUploadModal = () => {
    if (uploading) {
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl("");
    setAltText("");
    setShowUploadModal(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ======================================================
  // UPLOAD
  // ======================================================

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!selectedFile) {
      setError(
        "Please select an image first."
      );

      return;
    }

    try {
      setUploading(true);
      setError("");
      setMessage("");

      const token = getToken();

      if (!token) {
        setError(
          "Admin authentication token was not found."
        );

        return;
      }

      const formData = new FormData();

      formData.append(
        "image",
        selectedFile
      );

      formData.append(
        "altText",
        altText.trim()
      );

      const response = await fetch(
        `${API_URL}/gallery`,
        {
          method: "POST",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },

          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to upload image."
        );
      }

      setMessage(
        data.message ||
          "Gallery image added successfully."
      );

      closeUploadModal();

      await fetchImages();
    } catch (error) {
      console.error(
        "UPLOAD GALLERY ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to upload gallery image."
      );
    } finally {
      setUploading(false);
    }
  };

  // ======================================================
  // DELETE IMAGE
  // ======================================================

  const handleDelete = async (image) => {
    const confirmed =
      window.confirm(
        "Are you sure you want to remove this image from the gallery?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(image.id);

      setError("");
      setMessage("");

      const token = getToken();

      if (!token) {
        setError(
          "Admin authentication token was not found."
        );

        return;
      }

      const response = await fetch(
        `${API_URL}/gallery/${image.id}`,
        {
          method: "DELETE",

          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to remove image."
        );
      }

      setMessage(
        data.message ||
          "Gallery image removed successfully."
      );

      setImages((previous) =>
        previous.filter(
          (item) =>
            item.id !== image.id
        )
      );
    } catch (error) {
      console.error(
        "DELETE GALLERY ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to remove gallery image."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ======================================================
  // IMAGE URL
  // ======================================================

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return "";
    }

    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    return `${SERVER_URL}${imageUrl}`;
  };

  return (
    <section className="admin-content">

      <div className="admin-section-card">

        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="admin-section-heading">

          <div>

            <h3>
              Gallery Images
            </h3>

            <p>
              Upload or remove images shown
              in the website gallery.
            </p>

          </div>

          <div className="admin-gallery-heading-actions">

            <button
              className="admin-outline-btn"
              onClick={fetchImages}
              disabled={loading}
            >
              <RefreshCw size={16} />

              Refresh
            </button>

            <button
              className="admin-primary-btn"
              onClick={() =>
                setShowUploadModal(true)
              }
            >
              <Plus size={18} />

              Add Image
            </button>

          </div>

        </div>

        {/* ==================================================
            SUCCESS
        ================================================== */}

        {message && (
          <div className="admin-gallery-success">
            ✨ {message}
          </div>
        )}

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="admin-gallery-error">
            {error}
          </div>
        )}

        {/* ==================================================
            LOADING
        ================================================== */}

        {loading ? (

          <div className="admin-empty-state">

            <div className="booking-loader"></div>

            <p>
              Loading gallery images...
            </p>

          </div>

        ) : images.length === 0 ? (

          /* ==================================================
              EMPTY
          ================================================== */

          <div className="admin-empty-state">

            <Images size={42} />

            <h4>
              No gallery images yet
            </h4>

            <p>
              Add your first image and it will
              automatically appear in the
              website gallery.
            </p>

            <button
              className="admin-primary-btn admin-gallery-empty-add"
              onClick={() =>
                setShowUploadModal(true)
              }
            >
              <ImagePlus size={17} />

              Add First Image
            </button>

          </div>

        ) : (

          /* ==================================================
              IMAGE GRID
          ================================================== */

          <div className="admin-gallery-grid">

            {images.map((image) => (

              <article
                className="admin-gallery-card"
                key={image.id}
              >

                <div className="admin-gallery-image-wrapper">

                  <img
                    src={getImageUrl(
                      image.image_url
                    )}
                    alt={
                      image.alt_text ||
                      "Gallery"
                    }
                  />

                  <div className="admin-gallery-image-overlay">

                    <button
                      className="admin-gallery-delete-btn"
                      onClick={() =>
                        handleDelete(image)
                      }
                      disabled={
                        deletingId ===
                        image.id
                      }
                    >

                      <Trash2 size={17} />

                      {deletingId ===
                      image.id
                        ? "Removing..."
                        : "Remove"}

                    </button>

                  </div>

                </div>

                <div className="admin-gallery-card-info">

                  <strong>
                    {image.image_name ||
                      "Gallery Image"}
                  </strong>

                  <span>
                    {image.alt_text ||
                      "Freya Soul Star Galaxy"}
                  </span>

                </div>

              </article>

            ))}

          </div>

        )}

      </div>

      {/* ==================================================
          UPLOAD MODAL
      ================================================== */}

      {showUploadModal && (

        <div
          className="admin-gallery-modal-overlay"
          onClick={closeUploadModal}
        >

          <div
            className="admin-gallery-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="admin-gallery-modal-header">

              <div>

                <span>
                  ✨ Gallery Management
                </span>

                <h3>
                  Add New Image
                </h3>

                <p>
                  Select an image that will
                  appear in the homepage gallery.
                </p>

              </div>

              <button
                className="admin-gallery-modal-close"
                onClick={closeUploadModal}
                disabled={uploading}
              >
                <X size={20} />
              </button>

            </div>

            <form
              onSubmit={handleUpload}
              className="admin-gallery-upload-form"
            >

              {/* IMAGE PICKER */}

              <label className="admin-gallery-upload-box">

                {previewUrl ? (

                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="admin-gallery-preview"
                  />

                ) : (

                  <>

                    <Upload size={30} />

                    <strong>
                      Choose Gallery Image
                    </strong>

                    <span>
                      JPG, PNG or WEBP • Maximum 5 MB
                    </span>

                  </>

                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                />

              </label>

              {previewUrl && (
                <button
                  type="button"
                  className="admin-gallery-change-image"
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                >
                  Choose Different Image
                </button>
              )}

              {/* ALT TEXT */}

              <div className="admin-gallery-field">

                <label htmlFor="galleryAltText">
                  Image Description
                  <span>Optional</span>
                </label>

                <input
                  id="galleryAltText"
                  type="text"
                  value={altText}
                  onChange={(event) =>
                    setAltText(
                      event.target.value
                    )
                  }
                  placeholder="Example: Reiki healing workshop"
                  maxLength={255}
                />

                <small>
                  Used as accessible image text.
                </small>

              </div>

              {/* ACTIONS */}

              <div className="admin-gallery-modal-actions">

                <button
                  type="button"
                  className="admin-outline-btn"
                  onClick={closeUploadModal}
                  disabled={uploading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-btn"
                  disabled={
                    uploading ||
                    !selectedFile
                  }
                >
                  <Upload size={17} />

                  {uploading
                    ? "Uploading..."
                    : "Upload Image"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </section>
  );
};

export default GalleryManagement;