import { useEffect, useState } from "react";

import "./GallerySection.css";

import { Swiper, SwiperSlide } from "swiper/react";

import {
  Navigation,
  Pagination,
  Autoplay,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";


// ======================================================
// API
// ======================================================

const API_URL = "http://localhost:5000/api";
const SERVER_URL = "http://localhost:5000";


// ======================================================
// COMPONENT
// ======================================================

const GallerySection = () => {

  // ====================================================
  // STATE
  // ====================================================

  const [galleryImages, setGalleryImages] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  // ====================================================
  // FETCH GALLERY IMAGES
  // ====================================================

  useEffect(() => {

    const fetchGalleryImages = async () => {

      try {

        setLoading(true);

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

        setGalleryImages(
          data.images || []
        );

      } catch (error) {

        console.error(
          "FETCH HOME GALLERY ERROR:",
          error
        );

        setGalleryImages([]);

      } finally {

        setLoading(false);

      }

    };


    fetchGalleryImages();

  }, []);


  // ====================================================
  // IMAGE URL
  // ====================================================

  const getImageUrl = (imageUrl) => {

    if (!imageUrl) {
      return "";
    }

    // If backend ever returns a complete URL
    if (
      imageUrl.startsWith("http://") ||
      imageUrl.startsWith("https://")
    ) {
      return imageUrl;
    }

    // Backend currently returns:
    // /uploads/gallery/filename.jpg

    return `${SERVER_URL}${imageUrl}`;

  };


  // ====================================================
  // RENDER
  // ====================================================

  return (

    <section className="gallery-section">

      <div className="gallery-container">

        {/* ==============================================
            TITLE
        ============================================== */}

        <div className="gallery-title">

          <span className="gallery-badge">
            ✨ Our Healing Gallery
          </span>

          <h2 className="gallery-heading">
            Experience Our Healing Journey
          </h2>

          <p className="gallery-description">
            Explore beautiful moments from Reiki Healing,
            Tarot Reading, Angel Healing, Meditation
            Workshops and Spiritual Wellness sessions.
          </p>

        </div>


        {/* ==============================================
            LOADING
        ============================================== */}

        {loading && (

          <div className="gallery-loading">

            <div className="gallery-loader"></div>

            <p>
              Loading our healing gallery...
            </p>

          </div>

        )}


        {/* ==============================================
            EMPTY STATE
        ============================================== */}

        {!loading &&
          galleryImages.length === 0 && (

            <div className="gallery-empty">

              <span>
                ✨
              </span>

              <h3>
                Our Healing Gallery
              </h3>

              <p>
                Beautiful moments from our healing
                journey will appear here soon.
              </p>

            </div>

          )}


        {/* ==============================================
            SWIPER
        ============================================== */}

        {!loading &&
          galleryImages.length > 0 && (

            <Swiper

              modules={[
                Navigation,
                Pagination,
                Autoplay,
              ]}

              navigation

              pagination={{
                clickable: true,
              }}

              loop={
                galleryImages.length > 1
              }

              speed={800}

              autoplay={{
                delay: 3000,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}

              spaceBetween={25}

              breakpoints={{

                0: {
                  slidesPerView: 1,
                },

                640: {
                  slidesPerView: 2,
                },

                992: {
                  slidesPerView: 3,
                },

                1400: {
                  slidesPerView: 4,
                },

              }}

              className="gallery-swiper"

            >

              {galleryImages.map(
                (item) => (

                  <SwiperSlide
                    key={item.id}
                  >

                    <div className="gallery-card">

                      <img
                        src={getImageUrl(
                          item.image_url
                        )}
                        alt={
                          item.alt_text ||
                          "Freya Soul Star Galaxy"
                        }
                        loading="lazy"
                      />

                    </div>

                  </SwiperSlide>

                )
              )}

            </Swiper>

          )}

      </div>

    </section>

  );
};


export default GallerySection;