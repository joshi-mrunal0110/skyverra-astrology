import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  LockKeyhole,
  Sparkles,
  X,
} from "lucide-react";

import { FaChevronRight, FaHome } from "react-icons/fa";

import coursesData from "../../data/coursesData";
import "./Courses.css";

const Courses = () => {
  const navigate = useNavigate();

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  // ======================================================
  // AUTH CHECK
  // ======================================================

  const getLoggedInUser = () => {
    const storedUser =
      localStorage.getItem("user") || sessionStorage.getItem("user");

    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!storedUser || !token) {
      return null;
    }

    try {
      return JSON.parse(storedUser);
    } catch (error) {
      console.error("USER PARSE ERROR:", error);
      return null;
    }
  };

  // ======================================================
  // ENROLL
  // ======================================================

  const handleEnroll = (course) => {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");

    if (!token) {
      navigate("/login", {
        state: {
          fromCourse: course,
        },
      });
      return;
    }

    navigate("/user/dashboard", {
      state: {
        enrollCourse: course,
      },
    });
  };

  // ======================================================
  // CLOSE LOGIN PROMPT
  // ======================================================

  const closeLoginPrompt = () => {
    setShowLoginPrompt(false);
    setSelectedCourse(null);
  };

  return (
    <div className="courses-page">
      {/* ==========================================
    BREADCRUMB
========================================== */}
      <br />
      <br />
      <br />
      <br />

      <div className="services-breadcrumb-container">
        <nav className="services-breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="breadcrumb-home">
            <FaHome />
            <span>Home</span>
          </Link>

          <FaChevronRight className="breadcrumb-separator" />

          <span className="breadcrumb-current">Courses</span>
        </nav>
      </div>

      {/* ==================================================
          COURSES
      ================================================== */}

      <section className="courses-list-section" id="available-courses">
        <div className="courses-container">
          <div className="courses-section-heading">
            <span className="section-small-title">
              ✨ Our Training Programs
            </span>

            <h1>Choose Your Path</h1>

            <p>
              Select a course to explore its complete curriculum and enrollment
              options.
            </p>
          </div>

          <div className="courses-grid">
            {coursesData.map((course) => (
              <article className="course-card" key={course.id}>
                <div className="course-card-icon">{course.icon}</div>

                <span className="course-mode">{course.mode}</span>

                <h3>{course.title}</h3>

                <p className="course-description">{course.description}</p>

                <div className="course-price">
                  <span>Course Fee</span>
                  <strong>₹{course.price.toLocaleString("en-IN")}</strong>
                  <small>One-time training fee</small>
                </div>

                <div className="course-highlights">
                  {course.highlights.slice(0, 5).map((item, index) => (
                    <div className="course-highlight" key={index}>
                      <CheckCircle2 size={16} />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="course-card-actions">
                  <button
                    className="course-details-btn"
                    onClick={() => setSelectedCourse(course)}
                  >
                    View Details
                    <ArrowRight size={17} />
                  </button>

                  <button
                    className="course-enroll-btn"
                    onClick={() => handleEnroll(course)}
                  >
                    Enroll Now
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ==================================================
          LOGIN / REGISTER PROMPT
      ================================================== */}

      {showLoginPrompt && selectedCourse && (
        <div className="course-modal-overlay" onClick={closeLoginPrompt}>
          <div
            className="course-login-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="course-modal-close"
              onClick={closeLoginPrompt}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="course-login-icon">
              <LockKeyhole size={28} />
            </div>

            <span className="courses-badge">✨ Enrollment</span>

            <h2>Login to Enroll</h2>

            <p>You need to login or create an account before enrolling in:</p>

            <strong className="selected-course-name">
              {selectedCourse.title}
            </strong>

            <div className="course-login-actions">
              <button
                className="course-modal-login-btn"
                onClick={() =>
                  navigate("/login", {
                    state: {
                      fromCourse: selectedCourse.id,
                    },
                  })
                }
              >
                Login
              </button>

              <button
                className="course-modal-register-btn"
                onClick={() =>
                  navigate("/register", {
                    state: {
                      fromCourse: selectedCourse,
                    },
                  })
                }
              >
                Create Account
              </button>
            </div>

            <p className="course-modal-note">
              Already have an account? Choose Login. New here? Create your
              account to continue.
            </p>
          </div>
        </div>
      )}

      {/* ==================================================
          COURSE DETAILS MODAL
      ================================================== */}

      {selectedCourse && !showLoginPrompt && (
        <div
          className="course-modal-overlay"
          onClick={() => setSelectedCourse(null)}
        >
          <div
            className="course-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="course-modal-close"
              onClick={() => setSelectedCourse(null)}
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="course-details-modal-header">
              <div className="course-modal-large-icon">
                {selectedCourse.icon}
              </div>

              <div>
                {/*<span className="courses-badge">{selectedCourse.mode}</span>*/}

                <h2>{selectedCourse.title}</h2>

                <div className="course-modal-price">
                  ₹{selectedCourse.price.toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            <p className="course-modal-description">
              {selectedCourse.description}
            </p>

            <div className="course-curriculum">
              <h3>What You Will Learn</h3>

              {selectedCourse.curriculum.map((section, index) => (
                <div className="curriculum-section" key={index}>
                  <h4>{section.title}</h4>

                  <div className="curriculum-items">
                    {section.items.map((item, itemIndex) => (
                      <div className="curriculum-item" key={itemIndex}>
                        <Sparkles size={15} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="course-details-modal-footer">
              <button
                className="course-enroll-btn"
                onClick={() => handleEnroll(selectedCourse)}
              >
                Enroll Now
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Courses;