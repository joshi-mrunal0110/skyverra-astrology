import { useState } from "react";
import { Link } from "react-router-dom";

import {
  FaSpa,
  FaCalendarAlt,
  FaClock,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaCommentAlt,
  FaChevronDown,
  FaArrowRight,
  FaHome,
} from "react-icons/fa";

import servicesData from "../../data/servicesData";

import "./BookingSession.css";

function BookingSession() {
  const [formData, setFormData] = useState({
    service: "",
    date: "",
    time: "",
    fullName: "",
    email: "",
    mobile: "",
    message: "",
  });

  const [errors, setErrors] = useState({});

  // ==========================================
  // HANDLE INPUT CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Remove error when user starts correcting field
    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }
  };


  // ==========================================
  // FORM VALIDATION
  // ==========================================

  const validateForm = () => {
    const newErrors = {};

    if (!formData.service) {
      newErrors.service = "Please select a service.";
    }

    if (!formData.date) {
      newErrors.date = "Please select a date.";
    }

    if (!formData.time) {
      newErrors.time = "Please select a preferred time.";
    }

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Please enter your full name.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Please enter your email address.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      newErrors.email =
        "Please enter a valid email address.";
    }

    if (!formData.mobile.trim()) {
      newErrors.mobile =
        "Please enter your mobile number.";
    }

    return newErrors;
  };


  // ==========================================
  // HANDLE SUBMIT
  // ==========================================

  const handleSubmit = (e) => {
    e.preventDefault();

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    /*
      Backend connection will be added later.

      For now we only validate the form.
    */

    console.log("Booking form data:", formData);
  };


  return (
    <main className="booking-page">

      {/* ==========================================
          BREADCRUMB
      ========================================== */}

      <div className="booking-breadcrumb-container">

        <nav
          className="booking-breadcrumb"
          aria-label="Breadcrumb"
        >

          <Link
            to="/"
            className="booking-breadcrumb-home"
          >
            <FaHome />

            <span>
              Home
            </span>
          </Link>

          <FaArrowRight
            className="booking-breadcrumb-arrow"
          />

          <span className="booking-breadcrumb-current">
            Book A Session
          </span>

        </nav>

      </div>


      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <section className="booking-page-header">

        <span className="booking-page-tag">
          ✨ Begin Your Healing Journey
        </span>

        <h1>
          Book A Session
        </h1>

        <p>
          Choose your preferred healing session,
          select a convenient date and time, and
          take the next step toward your personal
          journey of healing and self-discovery.
        </p>

      </section>


      {/* ==========================================
          BOOKING FORM
      ========================================== */}

      <section className="booking-form-container">

        <form
          className="booking-form"
          onSubmit={handleSubmit}
        >

          {/* ========================================
              SERVICE
          ======================================== */}

          <div className="booking-field">

            <label htmlFor="service">
              Select Service
            </label>

            <div className="booking-input-wrapper">

              <FaSpa className="booking-input-icon" />

              <select
                id="service"
                name="service"
                value={formData.service}
                onChange={handleChange}
                className={
                  errors.service
                    ? "input-error"
                    : ""
                }
              >

                <option value="">
                  Select a healing service
                </option>

                {servicesData.map((service) => (
                  <option
                    key={service.id}
                    value={service.id}
                  >
                    {service.title}
                  </option>
                ))}

              </select>

              <FaChevronDown className="select-arrow" />

            </div>

            {errors.service && (
              <span className="booking-error">
                {errors.service}
              </span>
            )}

          </div>


          {/* ========================================
              DATE + TIME
          ======================================== */}

          <div className="booking-row">

            {/* DATE */}

            <div className="booking-field">

              <label htmlFor="date">
                Preferred Date
              </label>

              <div className="booking-input-wrapper">

                <FaCalendarAlt className="booking-input-icon" />

                <input
                  id="date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  min={
                    new Date()
                      .toISOString()
                      .split("T")[0]
                  }
                  className={
                    errors.date
                      ? "input-error"
                      : ""
                  }
                />

              </div>

              {errors.date && (
                <span className="booking-error">
                  {errors.date}
                </span>
              )}

            </div>


            {/* TIME */}

            <div className="booking-field">

              <label htmlFor="time">
                Preferred Time
              </label>

              <div className="booking-input-wrapper">

                <FaClock className="booking-input-icon" />

                <select
                  id="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  className={
                    errors.time
                      ? "input-error"
                      : ""
                  }
                >

                  <option value="">
                    Select a time
                  </option>

                  <option value="09:00 AM">
                    09:00 AM
                  </option>

                  <option value="10:00 AM">
                    10:00 AM
                  </option>

                  <option value="11:00 AM">
                    11:00 AM
                  </option>

                  <option value="12:00 PM">
                    12:00 PM
                  </option>

                  <option value="01:00 PM">
                    01:00 PM
                  </option>

                  <option value="02:00 PM">
                    02:00 PM
                  </option>

                  <option value="03:00 PM">
                    03:00 PM
                  </option>

                  <option value="04:00 PM">
                    04:00 PM
                  </option>

                  <option value="05:00 PM">
                    05:00 PM
                  </option>

                  <option value="06:00 PM">
                    06:00 PM
                  </option>

                  <option value="07:00 PM">
                    07:00 PM
                  </option>

                </select>

                <FaChevronDown className="select-arrow" />

              </div>

              {errors.time && (
                <span className="booking-error">
                  {errors.time}
                </span>
              )}

            </div>

          </div>


          {/* ========================================
              PERSONAL DETAILS
          ======================================== */}

          <div className="booking-section-title">

            <h2>
              Your Details
            </h2>

            <p>
              Please provide your contact information
              so we can confirm your session.
            </p>

          </div>


          {/* ========================================
              FULL NAME
          ======================================== */}

          <div className="booking-field">

            <label htmlFor="fullName">
              Full Name
            </label>

            <div className="booking-input-wrapper">

              <FaUser className="booking-input-icon" />

              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                className={
                  errors.fullName
                    ? "input-error"
                    : ""
                }
              />

            </div>

            {errors.fullName && (
              <span className="booking-error">
                {errors.fullName}
              </span>
            )}

          </div>


          {/* ========================================
              EMAIL + MOBILE
          ======================================== */}

          <div className="booking-row">

            {/* EMAIL */}

            <div className="booking-field">

              <label htmlFor="email">
                Email Address
              </label>

              <div className="booking-input-wrapper">

                <FaEnvelope className="booking-input-icon" />

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  className={
                    errors.email
                      ? "input-error"
                      : ""
                  }
                />

              </div>

              {errors.email && (
                <span className="booking-error">
                  {errors.email}
                </span>
              )}

            </div>


            {/* MOBILE */}

            <div className="booking-field">

              <label htmlFor="mobile">
                Mobile Number
              </label>

              <div className="booking-input-wrapper">

                <FaPhone className="booking-input-icon" />

                <input
                  id="mobile"
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="Enter your mobile number"
                  className={
                    errors.mobile
                      ? "input-error"
                      : ""
                  }
                />

              </div>

              {errors.mobile && (
                <span className="booking-error">
                  {errors.mobile}
                </span>
              )}

            </div>

          </div>


          {/* ========================================
              MESSAGE
          ======================================== */}

          <div className="booking-field">

            <label htmlFor="message">
              Additional Message
              <span className="optional-label">
                Optional
              </span>
            </label>

            <div className="booking-textarea-wrapper">

              <FaCommentAlt className="booking-textarea-icon" />

              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us anything you'd like us to know before your session..."
                rows="5"
              />

            </div>

          </div>


          {/* ========================================
              SUBMIT
          ======================================== */}

          <div className="booking-submit">

            <button
              type="submit"
              className="booking-submit-button"
            >

              Book A Session

              <FaArrowRight />

            </button>

            <p>
              ✨ Your session request will be reviewed
              and confirmed with you.
            </p>

          </div>

        </form>

      </section>

    </main>
  );
}

export default BookingSession;