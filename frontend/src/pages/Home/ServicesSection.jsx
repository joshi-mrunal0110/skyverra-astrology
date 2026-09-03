import "./ServicesSection.css";
import { Link } from "react-router-dom";
import { FaSpa, FaMoon, FaHandsHelping, FaArrowRight } from "react-icons/fa";

function ServicesSection() {
  return (
    <section className="services" id="services">
      {/* ==========================================
          SECTION HEADER
      ========================================== */}

      <div className="services-header">
        <span className="services-tag">✨ Our Healing Services</span>

        <h2>Transform Your Mind, Body & Soul</h2>

        <p>
          Discover personalized spiritual healing sessions designed to restore
          balance, remove energetic blockages, and guide you toward inner peace
          and self-discovery.
        </p>
      </div>

      {/* ==========================================
          SERVICES GRID
      ========================================== */}

      <div className="services-container">
        {/* ==========================================
            CARD 1 - REIKI
        ========================================== */}

        <div className="service-card-wrapper">
          <div className="service-card">
            {/* FRONT SIDE */}

            <div className="service-card-face service-card-front">
              <div className="service-icon">
                <FaSpa />
              </div>

              <h3>Reiki Healing</h3>

              <span className="learn-more-text">
                Learn More
                <FaArrowRight className="arrow" />
              </span>
            </div>

            {/* BACK SIDE */}

            <div className="service-card-face service-card-back">
              <div className="service-icon">
                <FaSpa />
              </div>

              <h3>Reiki Healing</h3>

              <p>
                Experience gentle energy healing that restores harmony, reduces
                stress, and promotes emotional and physical well-being.
              </p>

              <Link to="/services#energy-sound-healing">
                Learn More
                <FaArrowRight className="arrow" />
              </Link>
            </div>
          </div>
        </div>

        {/* ==========================================
            CARD 2 - TAROT
        ========================================== */}

        <div className="service-card-wrapper">
          <div className="service-card">
            {/* FRONT SIDE */}

            <div className="service-card-face service-card-front">
              <div className="service-icon">
                <FaMoon />
              </div>

              <h3>Tarot Reading</h3>

              <span className="learn-more-text">
                Learn More
                <FaArrowRight className="arrow" />
              </span>
            </div>

            {/* BACK SIDE */}

            <div className="service-card-face service-card-back">
              <div className="service-icon">
                <FaMoon />
              </div>

              <h3>Tarot Reading</h3>

              <p>
                Gain clarity and spiritual guidance through intuitive tarot
                readings that help you navigate life's important decisions.
              </p>

              <Link to="/services#energy-reading">
                Learn More
                <FaArrowRight className="arrow" />
              </Link>
            </div>
          </div>
        </div>

        {/* ==========================================
            CARD 3 - ANGEL HEALING
        ========================================== */}

        <div className="service-card-wrapper">
          <div className="service-card">
            {/* FRONT SIDE */}

            <div className="service-card-face service-card-front">
              <div className="service-icon">
                <FaHandsHelping />
              </div>

              <h3>Angel Healing</h3>

              <span className="learn-more-text">
                Learn More
                <FaArrowRight className="arrow" />
              </span>
            </div>

            {/* BACK SIDE */}

            <div className="service-card-face service-card-back">
              <div className="service-icon">
                <FaHandsHelping />
              </div>

              <h3>Angel Healing</h3>

              <p>
                Connect with divine angelic energies to receive protection,
                emotional healing, comfort, and spiritual guidance.
              </p>

              <Link to="/services">
                Learn More
                <FaArrowRight className="arrow" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ==========================================
          VIEW ALL SERVICES
      ========================================== */}

      <div className="services-btn">
        <Link to="/services" className="view-services-btn">
          View All Services
          <FaArrowRight className="btn-arrow" />
        </Link>
      </div>
    </section>
  );
}

export default ServicesSection;
