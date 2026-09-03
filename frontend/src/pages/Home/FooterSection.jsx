import "./FooterSection.css";

import {
  Phone,
  Mail,
  MapPin,
  ArrowRight,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa6";

const Footer = () => {
  return (
    <footer className="footer">

      {/* ================= MAIN FOOTER ================= */}

      <div className="footer-main">

        <div className="footer-grid">

          {/* ================= About ================= */}

          <div className="footer-column">

            <h3>Freya Soul Star Galaxy</h3>

            <p>
              Helping you embrace spiritual wellness through Reiki Healing,
              Tarot Reading, Angel Healing, Meditation and holistic guidance.
              Our mission is to bring peace, clarity and positive transformation
              into your life.
            </p>

            <div className="footer-socials">

  <a href="#" aria-label="Facebook">
    <FaFacebookF />
  </a>

  <a href="#" aria-label="Instagram">
    <FaInstagram />
  </a>

  <a href="#" aria-label="YouTube">
    <FaYoutube />
  </a>

  <a href="#" aria-label="WhatsApp">
    <FaWhatsapp />
  </a>

</div>

          </div>

          {/* ================= Quick Links ================= */}

          <div className="footer-column">

            <h4>Quick Links</h4>

            <ul>

              <li>
                <a href="#home">Home</a>
              </li>

              <li>
                <a href="#about">About</a>
              </li>

              <li>
                <a href="#services">Services</a>
              </li>

              <li>
                <a href="#gallery">Gallery</a>
              </li>

              <li>
                <a href="#testimonials">Testimonials</a>
              </li>

              <li>
                <a href="#contact">Contact</a>
              </li>

            </ul>

          </div>

          {/* ================= Services ================= */}

          <div className="footer-column">

            <h4>Our Services</h4>

            <ul>

              <li>Reiki Healing</li>

              <li>Tarot Reading</li>

              <li>Angel Healing</li>

              <li>Spiritual Guidance</li>

              <li>Meditation Sessions</li>

            </ul>

          </div>

          {/* ================= Contact ================= */}

          <div className="footer-column">

            <h4>Contact Us</h4>

            <div className="footer-contact">

              <p>
                <Phone size={18} />
                <span>+91 XXXXX XXXXX</span>
              </p>

              <p>
                <Mail size={18} />
                <span>info@freyasoulstargalaxy.com</span>
              </p>

              <p>
                <MapPin size={18} />
                <span>Vadodara, India</span>
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* ================= COPYRIGHT ================= */}

      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} Freya Soul Star Galaxy.
          All Rights Reserved.
        </p>


      </div>

    </footer>
  );
};

export default Footer;