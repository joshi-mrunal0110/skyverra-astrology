import "./HeroSection.css";
import { Link } from "react-router-dom";
import heroImage from "../../assets/hero-image.jpeg";

function HeroSection() {
  return (
    <section className="hero">

      {/* Background Image */}
      <img
        src={heroImage}
        alt="Meditation"
        className="hero-bg"
      />

      {/* Gradient Overlay */}
      <div className="hero-overlay"></div>

      {/* Content */}
      <div className="hero-content">

        <span className="hero-tag">
          ✨ Awaken • Heal • Transform
        </span>

        <h1>
          Heal Your Energy.
          <br />
          Transform Your <span>Life.</span>
        </h1>

        <p>
          Experience the power of Reiki Healing,
          Angel Healing, Crystal Healing,
          Sound Healing and Ancient Wisdom
          for mind, body and soul.
        </p>

        <div className="hero-buttons">

          {/* Book A Session */}
          <Link
            to="/book-session"
            className="primary-btn"
          >
            Book a Session
          </Link>

          {/* Explore Courses */}
          <button className="secondary-btn">
            Explore Courses
          </button>

        </div>

        <div className="hero-stats">

          <div>
            <h3>500+</h3>
            <p>Happy Students</p>
          </div>

          <div>
            <h3>50+</h3>
            <p>Workshops</p>
          </div>

          <div>
            <h3>10+</h3>
            <p>Healing Modalities</p>
          </div>

          <div>
            <h3>100%</h3>
            <p>Positive Feedback</p>
          </div>

        </div>

      </div>

    </section>
  );
}

export default HeroSection;