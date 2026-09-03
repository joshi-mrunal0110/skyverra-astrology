import { useState } from "react";
import "./Navbar.css";
import logo from "../../assets/logo.jpeg";
import { HiOutlineMenuAlt3 } from "react-icons/hi";
import { IoClose } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Logo */}

        <div className="logo-section">
          <img src={logo} alt="Freya Soul Star Galaxy" className="logo-image" />

          <div className="brand-text">
            <h2 className="brand-name">Freya Soul Star Galaxy</h2>

            <p className="brand-tagline">Spiritual Wellness & Healing</p>
          </div>
        </div>

        {/* Navigation */}

        <nav className={menuOpen ? "nav active" : "nav"}>
          <ul className="nav-links">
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
        </nav>

        {/* Sign In */}

        <button className="signin-btn" onClick={() => navigate("/login")}>Sign In</button>

        {/* Hamburger */}

        <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <IoClose /> : <HiOutlineMenuAlt3 />}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
