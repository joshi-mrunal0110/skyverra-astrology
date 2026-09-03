import "./GallerySection.css";

import galleryImages from "./galleryData";

import { Swiper, SwiperSlide } from "swiper/react";

import {
  Navigation,
  Pagination,
  Autoplay,
} from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

const GallerySection = () => {
  return (
<section className="gallery-section">
  <div className="gallery-container">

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

    <Swiper
      modules={[
        Navigation,
        Pagination,
        Autoplay,
      ]}
      navigation
      pagination={{ clickable: true }}
      loop={true}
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
    >
      {galleryImages.map((item) => (
        <SwiperSlide key={item.id}>
          <div className="gallery-card">
            <img
              src={item.image}
              alt={item.alt}
              loading="lazy"
            />
          </div>
        </SwiperSlide>
      ))}
    </Swiper>

  </div>
</section>
  );
};

export default GallerySection;