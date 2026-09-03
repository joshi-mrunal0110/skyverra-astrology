import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import React from "react";

import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

import "./Auth.css";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  // ==============================
  // FORM DATA
  // ==============================

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [agreeTerms, setAgreeTerms] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==============================
  // HANDLE INPUT CHANGE
  // ==============================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ==============================
  // HANDLE REGISTER
  // ==============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    // Check all fields
    if (
      !formData.fullName ||
      !formData.email ||
      !formData.mobile ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    // Check password
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Check terms
    if (!agreeTerms) {
      setError("Please agree to the Terms & Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      // Backend returned error
      if (!response.ok) {
        setError(
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      // ==============================
      // SUCCESS
      // ==============================

      setMessage(
        data.message ||
          "Registration successful! You can now sign in."
      );

      // Clear form
      setFormData({
        fullName: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
      });

      setAgreeTerms(false);

      // Go to login
      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (error) {
      console.error("Registration error:", error);

      setError(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* ==============================
          LEFT PANEL
      ============================== */}

      <div className="auth-left">

        <img
          src="/images/auth-bg.jpeg"
          alt=""
          className="auth-background-image"
          aria-hidden="true"
        />

        <div className="overlay"></div>

        <div className="auth-brand">

          <h1>Freya Soul Star Galaxy</h1>

          <p>
            Begin your journey towards healing, clarity and spiritual
            transformation.
          </p>

          <div className="brand-quote">

            <Sparkles size={22} />

            <span>
              "Every new beginning starts with one small step."
            </span>

          </div>

        </div>
      </div>


      {/* ==============================
          RIGHT PANEL
      ============================== */}

      <div className="auth-right">

        <div className="auth-card">

          {/* ==============================
              HEADER
          ============================== */}

          <div className="auth-header">

            <span className="auth-badge">
              ✨ Create Your Account
            </span>

            <Link to="/" className="back-home">
              ← Back to Home
            </Link>

          </div>


          <h2>Register</h2>

          <p>
            Join Freya Soul Star Galaxy and begin your spiritual journey.
          </p>


          {/* ==============================
              SUCCESS MESSAGE
          ============================== */}

          {message && (
            <div className="auth-success-message">
              {message}
            </div>
          )}


          {/* ==============================
              ERROR MESSAGE
          ============================== */}

          {error && (
            <div className="auth-error-message">
              {error}
            </div>
          )}


          {/* ==============================
              REGISTER FORM
          ============================== */}

          <form onSubmit={handleSubmit}>

            {/* Name */}

            <div className="input-group">

              <User size={20} />

              <input
                type="text"
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
              />

            </div>


            {/* Email */}

            <div className="input-group">

              <Mail size={20} />

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />

            </div>


            {/* Phone */}

            <div className="input-group">

              <Phone size={20} />

              <input
                type="tel"
                name="mobile"
                placeholder="Mobile Number"
                value={formData.mobile}
                onChange={handleChange}
                autoComplete="tel"
              />

            </div>


            {/* Password */}

            <div className="input-group">

              <Lock size={20} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>


            {/* Confirm Password */}

            <div className="input-group">

              <Lock size={20} />

              <input
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>


            {/* ==============================
                TERMS
            ============================== */}

            <div className="auth-options">

              <label>

                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) =>
                    setAgreeTerms(e.target.checked)
                  }
                />

                I agree to the Terms & Privacy Policy

              </label>

            </div>


            {/* ==============================
                REGISTER BUTTON
            ============================== */}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>


          {/* ==============================
              DIVIDER
          ============================== */}

          <div className="divider">

            <span>OR</span>

          </div>


          {/* ==============================
              LOGIN LINK
          ============================== */}

          <p className="auth-switch">

            Already have an account?

            <Link to="/login">
              Sign In
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
};

export default Register;