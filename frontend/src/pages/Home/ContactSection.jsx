import "./ContactSection.css";

import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaWhatsapp,
  FaInstagram,
  FaFacebookF,
  FaYoutube,
} from "react-icons/fa";

import { IoSend } from "react-icons/io5";

const ContactSection = () => {
  return (
    <section className="contact-section" id="contact">

      <div className="contact-container">

        {/* ================= Header ================= */}

        <div className="contact-title">

          <span className="contact-badge">
            ✨ Contact Us
          </span>

          <h2 className="contact-heading">
            Let's Begin Your Healing Journey
          </h2>

          <p className="contact-description">
            Whether you're looking for Reiki Healing,
            Tarot Reading, Angel Healing, or simply have
            questions about your spiritual path, we'd love
            to hear from you.
          </p>

        </div>

        {/* ================= Content ================= */}

        <div className="contact-wrapper">

          {/* ========================================= */}

          <div className="contact-info">

            <div className="info-card">

              <div className="info-icon">
                <FaPhoneAlt />
              </div>

              <div>

                <h4>Call Us</h4>

                <p>+91 98765 43210</p>

              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <FaEnvelope />
              </div>

              <div>

                <h4>Email</h4>

                <p>contact@freyasoulstargalaxy.com</p>

              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <FaMapMarkerAlt />
              </div>

              <div>

                <h4>Location</h4>

                <p>
                  Mumbai, Maharashtra
                  <br />
                  India
                </p>

              </div>

            </div>

            <div className="info-card">

              <div className="info-icon">
                <FaClock />
              </div>

              <div>

                <h4>Working Hours</h4>

                <p>
                  Monday - Saturday
                  <br />
                  10:00 AM - 7:00 PM
                </p>

              </div>

            </div>

            {/* ================= Social ================= */}

            <div className="social-box">

              <h4>Follow Us</h4>

              <div className="social-icons">

                <a href="#">
                  <FaInstagram />
                </a>

                <a href="#">
                  <FaFacebookF />
                </a>

                <a href="#">
                  <FaYoutube />
                </a>

                <a href="#">
                  <FaWhatsapp />
                </a>

              </div>

            </div>

          </div>

          {/* ========================================= */}

          <div className="contact-form-wrapper">

            <form className="contact-form">

              <div className="form-grid">

                <div className="form-group">

                  <label>Full Name</label>

                  <input
                    type="text"
                    placeholder="Enter your name"
                  />

                </div>

                <div className="form-group">

                  <label>Email Address</label>

                  <input
                    type="email"
                    placeholder="Enter your email"
                  />

                </div>

                <div className="form-group">

                  <label>Phone Number</label>

                  <input
                    type="tel"
                    placeholder="Enter phone number"
                  />

                </div>

                <div className="form-group">

                  <label>Select Service</label>

                  <select>

                    <option>
                      Choose a Service
                    </option>

                    <option>
                      Reiki Healing
                    </option>

                    <option>
                      Tarot Reading
                    </option>

                    <option>
                      Angel Healing
                    </option>

                    <option>
                      Meditation
                    </option>

                    <option>
                      Spiritual Guidance
                    </option>

                  </select>

                </div>

              </div>

              <div className="form-group">

                <label>Preferred Date</label>

                <input type="date" />

              </div>

              <div className="form-group">

                <label>Your Message</label>

                <textarea
                  rows="6"
                  placeholder="Write your message here..."
                ></textarea>

              </div>

              <button
                type="submit"
                className="contact-btn"
              >

                Send Message

                <IoSend />

              </button>

            </form>

          </div>

        </div>

        {/* ================= CTA ================= */}

        <div className="contact-cta">

          <h3>
            Need Immediate Assistance?
          </h3>

          <p>
            Speak with us directly or connect instantly
            through WhatsApp for quick guidance.
          </p>

          <div className="cta-buttons">

            <a
              href="tel:+919876543210"
              className="call-btn"
            >
              <FaPhoneAlt />
              Call Now
            </a>

            <a
              href="https://wa.me/919876543210"
              className="whatsapp-btn"
            >
              <FaWhatsapp />
              WhatsApp
            </a>

          </div>

        </div>

        {/* ================= Map ================= */}

        <div className="contact-map">

          <iframe
            title="Google Map"
            src="https://www.google.com/maps?q=Vadodara,Gujarat&output=embed"
            loading="lazy"
            allowFullScreen
          ></iframe>

        </div>

      </div>

    </section>
  );
};

export default ContactSection;