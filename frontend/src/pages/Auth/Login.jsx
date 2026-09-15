import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

import "./Auth.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  // ======================================================
  // FORM DATA
  // ======================================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ======================================================
  // HANDLE LOGIN
  // ======================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    // --------------------------------
    // CHECK FIELDS
    // --------------------------------

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // --------------------------------
      // LOGIN API
      // --------------------------------

      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      // --------------------------------
      // BACKEND ERROR
      // --------------------------------

      if (!response.ok) {
        setError(
          data.message || "Invalid email or password."
        );
        setLoading(false);
        return;
      }

      // --------------------------------
      // CHECK TOKEN + USER
      // --------------------------------

      if (!data.token || !data.user) {
        setError(
          "Login failed. Invalid response from server."
        );
        setLoading(false);
        return;
      }

      // --------------------------------
      // CLEAR OLD LOGIN DATA
      // --------------------------------

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");

      // --------------------------------
      // STORE LOGIN DATA
      // --------------------------------

      if (rememberMe) {
        localStorage.setItem("token", data.token);
        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );
      }

      // --------------------------------
      // SUCCESS MESSAGE
      // --------------------------------

      setMessage(
        data.message ||
          "Login successful! Welcome back."
      );

      // ==================================================
      // IMPORTANT:
      // GET THE COURSE THAT THE USER SELECTED BEFORE LOGIN
      // ==================================================

      const selectedCourse =
        location.state?.fromCourse || null;

      // --------------------------------
      // ROLE BASED REDIRECTION
      // --------------------------------

      if (data.user?.role === "admin") {
        // ADMIN
        navigate("/admin/dashboard");
      } else {
        // NORMAL USER

        navigate("/user/dashboard", {
          state: selectedCourse
            ? {
                enrollCourse: selectedCourse,
              }
            : undefined,
          replace: true,
        });
      }
    } catch (error) {
      console.error("Login error:", error);

      setError(
        "Unable to connect to the server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // FORGOT PASSWORD
  // ======================================================

  const handleForgotPassword = (e) => {
    e.preventDefault();

    setMessage(
      "Password reset functionality will be available soon."
    );

    setError("");
  };

  return (
    <div className="auth-page">

      {/* ==================================================
          LEFT SECTION
      ================================================== */}

      <div className="auth-left">

        <img
          src="/images/auth-bg.jpeg"
          alt=""
          className="auth-background-image"
          aria-hidden="true"
        />

        <div className="overlay"></div>

        <div className="auth-brand">

          <h1>
            Freya Soul Star Galaxy
          </h1>

          <p>
            Heal your soul. Discover your purpose.
            Transform your life.
          </p>

          <div className="brand-quote">

            <Sparkles size={22} />

            <span>
              "Every soul deserves peace, clarity
              and divine guidance."
            </span>

          </div>

        </div>

      </div>

      {/* ==================================================
          RIGHT SECTION
      ================================================== */}

      <div className="auth-right">

        <div className="auth-card">

          {/* ==================================================
              HEADER
          ================================================== */}

          <div className="auth-header">

            <span className="auth-badge">
              ✨ Welcome Back
            </span>

            <Link
              to="/"
              className="back-home"
            >
              ← Back to Home
            </Link>

          </div>

          <h2>
            Sign In
          </h2>

          <p>
            Login to continue your spiritual journey.
          </p>

          {/* ==================================================
              SUCCESS MESSAGE
          ================================================== */}

          {message && (
            <div className="auth-success-message">
              {message}
            </div>
          )}

          {/* ==================================================
              ERROR MESSAGE
          ================================================== */}

          {error && (
            <div className="auth-error-message">
              {error}
            </div>
          )}

          {/* ==================================================
              LOGIN FORM
          ================================================== */}

          <form onSubmit={handleLogin}>

            {/* EMAIL */}

            <div className="input-group">

              <Mail size={20} />

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                autoComplete="email"
              />

            </div>

            {/* PASSWORD */}

            <div className="input-group">

              <Lock size={20} />

              <input
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(!showPassword)
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>

            </div>

            {/* ==================================================
                REMEMBER ME / FORGOT PASSWORD
            ================================================== */}

            <div className="auth-options">

              <label>

                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(
                      e.target.checked
                    )
                  }
                />

                Remember Me

              </label>

              <a
                href="#"
                onClick={handleForgotPassword}
              >
                Forgot Password?
              </a>

            </div>

            {/* ==================================================
                LOGIN BUTTON
            ================================================== */}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading
                ? "Signing In..."
                : "Sign In"}
            </button>

          </form>

          {/* ==================================================
              DIVIDER
          ================================================== */}

          <div className="divider">
            <span>OR</span>
          </div>

          {/* ==================================================
              REGISTER
          ================================================== */}

          <p className="auth-switch">

            Don't have an account?

            <Link to="/register">
              Register
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
};

export default Login;