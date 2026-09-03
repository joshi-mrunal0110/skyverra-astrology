import "./AboutSection.css";
import founder from "../../assets/founder.jpeg"; 

function AboutSection() {
  return (
    <section className="about">

      <div className="section-heading">

        <span className="section-tag">
          ✨ About Freya Soul Star
        </span>

        <h2>
          Meet Your Spiritual Guide
        </h2>

      </div>

      <div className="about-container">

        {/* Left */}

        <div className="about-image">

          <div className="image-ring"></div>

          <img
            src={founder}
            alt="Founder"
          />

        </div>

        {/* Right */}

        <div className="about-content">

          <span className="about-badge">
            Certified Spiritual Mentor
          </span>

          <h4>
            Guiding Souls Towards
            Healing, Peace &
            Self-Discovery
          </h4>

          <p>
            At Freya Soul Star Galaxy, we believe every soul possesses
            the power to heal, transform and shine. Through Reiki,
            Angel Healing, Crystal Therapy, Tarot Guidance and
            Meditation, we help individuals reconnect with their
            highest self and live a balanced, meaningful life.
          </p>

          <div className="about-features">

            <div>✔ Reiki Healing</div>
            <div>✔ Angel Guidance</div>
            <div>✔ Crystal Healing</div>
            <div>✔ Tarot Reading</div>
            <div>✔ Chakra Balancing</div>
            <div>✔ Meditation Coaching</div>

          </div>

          <div className="about-stats">

            <div className="stat-card">

              <h4>15+</h4>

              <span>Years Experience</span>

            </div>

            <div className="stat-card">

              <h4>1000+</h4>

              <span>Happy Clients</span>

            </div>

            <div className="stat-card">

              <h4>8+</h4>

              <span>Healing Modalities</span>

            </div>

            <div className="stat-card">

              <h4>Certified</h4>

              <span>Spiritual Mentor</span>

            </div>

          </div>

          <button className="about-btn">

            Know More About Me →

          </button>

        </div>

      </div>

    </section>
  );
}

export default AboutSection;