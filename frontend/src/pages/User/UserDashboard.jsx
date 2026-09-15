import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  CalendarCheck,
  GraduationCap,
  BookOpen,
  User,
  LogOut,
  Menu,
  X,
  Plus,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock,
} from "lucide-react";

import "./UserDashboard.css";

const API_URL = "http://localhost:5000/api";

const UserDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // ======================================================
  // USER
  // ======================================================

  const storedUser =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user"));

  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");

  // ======================================================
  // STATE
  // ======================================================

  const [activeSection, setActiveSection] = useState("overview");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ======================================================
  // BOOKINGS
  // ======================================================

  const [bookings, setBookings] = useState([]);

  const [bookingStats, setBookingStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
  });

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  // ======================================================
  // BOOKING NOTIFICATION
  // ======================================================

  const [notification, setNotification] = useState(null);

  const previousBookingStatuses = useRef({});

  // ======================================================
  // COURSES / ENROLLMENTS
  // ======================================================

  const [enrollments, setEnrollments] = useState([]);

  const [enrollmentLoading, setEnrollmentLoading] = useState(true);

  const [enrollmentRefreshing, setEnrollmentRefreshing] = useState(false);

  const [enrollmentError, setEnrollmentError] = useState("");

  const [enrolling, setEnrolling] = useState(false);

  const [enrollmentMessage, setEnrollmentMessage] = useState("");

  const [enrollmentMessageType, setEnrollmentMessageType] = useState("");

  // ======================================================
  // PAYMENTS
  // ======================================================

  const [payingEnrollmentId, setPayingEnrollmentId] = useState(null);

  const [paymentMessage, setPaymentMessage] = useState("");

  const [paymentError, setPaymentError] = useState("");

  // ======================================================
  // MENU
  // ======================================================

  const menuItems = [
    {
      id: "overview",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "bookings",
      label: "My Bookings",
      icon: CalendarCheck,
    },
    {
      id: "courses",
      label: "Courses",
      icon: GraduationCap,
    },
    {
      id: "learning",
      label: "My Learning",
      icon: BookOpen,
    },
    {
      id: "profile",
      label: "My Profile",
      icon: User,
    },
  ];

  // ======================================================
  // GET MY BOOKINGS
  // ======================================================

  const fetchMyBookings = async (showLoader = false) => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (showLoader) {
      setRefreshing(true);
    }

    try {
      const response = await fetch(`${API_URL}/bookings/my`, {
        method: "GET",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your bookings.");
      }

      const newBookings = data.bookings || [];

      // ==================================================
      // DETECT ADMIN STATUS CHANGE
      // ==================================================

      newBookings.forEach((booking) => {
        const previousStatus = previousBookingStatuses.current[booking.id];

        const currentStatus = booking.status;

        if (previousStatus && previousStatus !== currentStatus) {
          if (currentStatus === "confirmed") {
            setNotification({
              type: "confirmed",
              booking,
            });
          }

          if (currentStatus === "cancelled") {
            setNotification({
              type: "cancelled",
              booking,
            });
          }
        }

        previousBookingStatuses.current[booking.id] = currentStatus;
      });

      setBookings(newBookings);

      setBookingStats(
        data.stats || {
          totalBookings: newBookings.length,

          pendingBookings: newBookings.filter(
            (item) => item.status === "pending",
          ).length,

          confirmedBookings: newBookings.filter(
            (item) => item.status === "confirmed",
          ).length,

          cancelledBookings: newBookings.filter(
            (item) => item.status === "cancelled",
          ).length,
        },
      );

      setError("");
    } catch (error) {
      console.error("USER BOOKINGS ERROR:", error);

      setError(error.message || "Unable to load your bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ======================================================
  // GET MY COURSE ENROLLMENTS
  // ======================================================

  const fetchMyEnrollments = async (showLoader = false) => {
    if (!token) {
      navigate("/login");
      return;
    }

    if (showLoader) {
      setEnrollmentRefreshing(true);
    }

    try {
      const response = await fetch(`${API_URL}/enrollments/my`, {
        method: "GET",

        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your courses.");
      }

      setEnrollments(data.enrollments || []);

      setEnrollmentError("");
    } catch (error) {
      console.error("USER ENROLLMENTS ERROR:", error);

      setEnrollmentError(error.message || "Unable to load your courses.");
    } finally {
      setEnrollmentLoading(false);
      setEnrollmentRefreshing(false);
    }
  };

  // ======================================================
  // SUBMIT COURSE ENROLLMENT
  // ======================================================

  const submitCourseEnrollment = async (course) => {
    if (!course) {
      return;
    }

    if (!token) {
      navigate("/login", {
        state: {
          fromCourse: course,
        },
      });

      return;
    }

    // ==================================================
    // SUPPORT DIFFERENT POSSIBLE COURSE FIELD NAMES
    // ==================================================

    const courseId = course.id || course.courseId || course.course_id;

    const courseTitle =
      course.title || course.courseTitle || course.course_title;

    const coursePrice =
      course.price ?? course.coursePrice ?? course.course_price ?? 0;

    if (!courseId || !courseTitle) {
      setEnrollmentMessage("Unable to identify the selected course.");

      setEnrollmentMessageType("error");

      return;
    }

    try {
      setEnrolling(true);

      setEnrollmentMessage("");
      setEnrollmentMessageType("");

      const response = await fetch(`${API_URL}/enrollments`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",

          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          courseId,
          courseTitle,
          coursePrice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit enrollment request.",
        );
      }

      setEnrollmentMessage(
        data.message ||
          "Your enrollment request has been submitted successfully.",
      );

      setEnrollmentMessageType("success");

      // ==================================================
      // REFRESH ENROLLMENTS
      // ==================================================

      await fetchMyEnrollments(false);

      // ==================================================
      // MOVE USER TO COURSES SECTION
      // ==================================================

      setActiveSection("courses");
    } catch (error) {
      console.error("COURSE ENROLLMENT ERROR:", error);

      setEnrollmentMessage(
        error.message || "Unable to submit enrollment request.",
      );

      setEnrollmentMessageType("error");
    } finally {
      setEnrolling(false);
    }
  };

  // ======================================================
  // COURSE PAYMENT
  // ======================================================

  const handleCoursePayment = async (enrollment) => {
    if (!enrollment) {
      return;
    }

    // ==================================================
    // PREVENT PAYMENT FOR ALREADY PAID COURSE
    // ==================================================

    if (enrollment.isPaid) {
      setPaymentMessage("This course has already been paid for.");
      setPaymentError("");

      return;
    }

    if (enrollment.status !== "approved") {
      setPaymentError(
        "This course must be approved before payment can be made.",
      );

      setPaymentMessage("");

      return;
    }

    try {
      setPaymentMessage("");
      setPaymentError("");

      setPayingEnrollmentId(enrollment.id);

      const currentToken =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (!currentToken) {
        setPaymentError("Please login again to continue.");

        setPayingEnrollmentId(null);

        navigate("/login");

        return;
      }

      // ==================================================
      // CREATE RAZORPAY ORDER
      // ==================================================

      const orderResponse = await fetch(
        `${API_URL}/payments/create-order`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",

            Authorization: `Bearer ${currentToken}`,
          },

          body: JSON.stringify({
            paymentType: "course",

            enrollmentId: enrollment.id,
          }),
        },
      );

      const orderData = await orderResponse.json();

      if (!orderResponse.ok || !orderData.success) {
        throw new Error(
          orderData.message || "Unable to create payment order.",
        );
      }

      // ==================================================
      // CHECK RAZORPAY CHECKOUT
      // ==================================================

      if (!window.Razorpay) {
        throw new Error(
          "Razorpay Checkout could not be loaded. Please refresh the page.",
        );
      }

      // ==================================================
      // RAZORPAY CHECKOUT OPTIONS
      // ==================================================

      const options = {
        key: orderData.key,

        amount: orderData.amount,

        currency: orderData.currency || "INR",

        name: "Freya Soul Star Galaxy",

        description:
          orderData.courseTitle ||
          enrollment.course_title ||
          "Spiritual Healing Course",

        order_id: orderData.orderId,

        prefill: {
          name:
            storedUser?.fullName ||
            storedUser?.full_name ||
            storedUser?.name ||
            "",

          email: storedUser?.email || "",
        },

        notes: {
          enrollment_id: String(enrollment.id),
        },

        theme: {
          color: "#6b2fb3",
        },

        handler: async function (response) {
          try {
            setPaymentMessage("Verifying your payment...");

            setPaymentError("");

            // ==================================================
            // VERIFY PAYMENT WITH BACKEND
            // ==================================================

            const verifyResponse = await fetch(
              `${API_URL}/payments/verify`,
              {
                method: "POST",

                headers: {
                  "Content-Type": "application/json",

                  Authorization: `Bearer ${currentToken}`,
                },

                body: JSON.stringify({
                  razorpay_payment_id:
                    response.razorpay_payment_id,

                  razorpay_order_id:
                    response.razorpay_order_id,

                  razorpay_signature:
                    response.razorpay_signature,
                }),
              },
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(
                verifyData.message || "Payment verification failed.",
              );
            }

            // ==================================================
            // PAYMENT SUCCESS
            // ==================================================

            setPaymentMessage(
              "Payment successful! Your course is now available.",
            );

            setPaymentError("");

            // ==================================================
            // REFRESH ENROLLMENTS
            // ==================================================

            const refreshedResponse = await fetch(
              `${API_URL}/enrollments/my`,
              {
                method: "GET",

                headers: {
                  Authorization: `Bearer ${currentToken}`,
                },
              },
            );

            const refreshedData =
              await refreshedResponse.json();

            if (
              refreshedResponse.ok &&
              refreshedData.success
            ) {
              setEnrollments(
                refreshedData.enrollments || [],
              );
            }

            setPayingEnrollmentId(null);
          } catch (error) {
            console.error(
              "PAYMENT VERIFICATION ERROR:",
              error,
            );

            setPaymentError(
              error.message ||
                "Payment verification failed.",
            );

            setPaymentMessage("");

            setPayingEnrollmentId(null);
          }
        },

        modal: {
          ondismiss: function () {
            setPayingEnrollmentId(null);

            setPaymentMessage(
              "Payment window was closed.",
            );
          },
        },
      };

      // ==================================================
      // OPEN RAZORPAY
      // ==================================================

      const razorpayCheckout =
        new window.Razorpay(options);

      razorpayCheckout.on(
        "payment.failed",
        function (response) {
          console.error(
            "Razorpay payment failed:",
            response.error,
          );

          setPaymentError(
            response.error?.description ||
              "Payment failed. Please try again.",
          );

          setPaymentMessage("");

          setPayingEnrollmentId(null);
        },
      );

      razorpayCheckout.open();
    } catch (error) {
      console.error(
        "COURSE PAYMENT ERROR:",
        error,
      );

      setPaymentError(
        error.message ||
          "Unable to start payment.",
      );

      setPaymentMessage("");

      setPayingEnrollmentId(null);
    }
  };

  // ======================================================
  // INITIAL LOAD
  // ======================================================

  useEffect(() => {
    fetchMyBookings(true);

    fetchMyEnrollments(true);
  }, []);

  // ======================================================
  // AUTOMATIC BOOKING STATUS CHECK
  // ======================================================

  useEffect(() => {
    const interval = setInterval(() => {
      fetchMyBookings(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [token]);

  // ======================================================
  // AUTOMATIC COURSE STATUS CHECK
  // ======================================================

  useEffect(() => {
    const interval = setInterval(() => {
      fetchMyEnrollments(false);
    }, 15000);

    return () => clearInterval(interval);
  }, [token]);

  // ======================================================
  // HANDLE COURSE PASSED FROM COURSES PAGE / LOGIN
  // ======================================================

  useEffect(() => {
    const course = location.state?.enrollCourse;

    if (!course) {
      return;
    }

    // ----------------------------------------------------
    // Submit the selected course
    // ----------------------------------------------------

    submitCourseEnrollment(course);

    // ----------------------------------------------------
    // Clear navigation state.
    //
    // This prevents the enrollment request from being
    // submitted again if the dashboard is refreshed.
    // ----------------------------------------------------

    navigate("/user/dashboard", {
      replace: true,
    });
  }, [location.state]);

  // ======================================================
  // CLOSE NOTIFICATION
  // ======================================================

  const closeNotification = () => {
    setNotification(null);
  };

  // ======================================================
  // SECTION CHANGE
  // ======================================================

  const handleSectionChange = (section) => {
    setActiveSection(section);

    setSidebarOpen(false);
  };

  // ======================================================
  // LOGOUT
  // ======================================================

  const handleLogout = () => {
    localStorage.removeItem("token");

    localStorage.removeItem("user");

    sessionStorage.removeItem("token");

    sessionStorage.removeItem("user");

    navigate("/login");
  };

  // ======================================================
  // DATE FORMAT
  // ======================================================

  const formatDate = (date) => {
    if (!date) return "";

    const raw = String(date).slice(0, 10);

    const parts = raw.split("-");

    if (parts.length !== 3) {
      return "";
    }

    const year = Number(parts[0]);

    const month = Number(parts[1]);

    const day = Number(parts[2]);

    if (!year || !month || !day) {
      return "";
    }

    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",

      month: "short",

      year: "numeric",
    }).format(new Date(year, month - 1, day));
  };

  // ======================================================
  // TIME FORMAT
  // ======================================================

  const formatTime = (time) => {
    if (!time) return "";

    const raw = String(time).slice(0, 5);

    const parts = raw.split(":");

    if (parts.length < 2) {
      return raw;
    }

    const hours = Number(parts[0]);

    const minutes = Number(parts[1]);

    if (Number.isNaN(hours) || Number.isNaN(minutes)) {
      return raw;
    }

    const date = new Date();

    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-IN", {
      hour: "2-digit",

      minute: "2-digit",
    });
  };

  // ======================================================
  // STATUS TEXT
  // ======================================================

  const getStatusLabel = (status) => {
    if (status === "pending") {
      return "Pending";
    }

    if (status === "confirmed") {
      return "Confirmed";
    }

    if (status === "cancelled") {
      return "Cancelled";
    }

    return status;
  };

  // ======================================================
  // COURSE STATUS
  // ======================================================

  const getCourseStatusLabel = (status) => {
    if (status === "pending") {
      return "Pending Approval";
    }

    if (status === "approved") {
      return "Approved";
    }

    if (status === "rejected") {
      return "Rejected";
    }

    return status;
  };

  // ======================================================
  // PROTECT DASHBOARD
  // ======================================================

  if (!token || !storedUser) {
    return null;
  }

  // ======================================================
  // COUNTS
  // ======================================================

  const pendingEnrollments = enrollments.filter(
    (item) => item.status === "pending",
  );

  // IMPORTANT:
  // My Learning should contain ONLY approved AND paid courses.

  const approvedEnrollments = enrollments.filter(
    (item) =>
      item.status === "approved" &&
      item.isPaid === true,
  );

  // ======================================================
  // RETURN
  // ======================================================

  return (
    <div className="user-dashboard">
      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside
        className={`user-sidebar ${
          sidebarOpen ? "user-sidebar-open" : ""
        }`}
      >
        <div className="user-sidebar-header">
          <div className="user-brand">
            <span className="user-logo-mark">
              ✨
            </span>

            <div>
              <h2>Freya Soul Star</h2>

              <p>User Dashboard</p>
            </div>
          </div>

          <button
            className="user-sidebar-close"
            onClick={() =>
              setSidebarOpen(false)
            }
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="user-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`user-nav-item ${
                  activeSection === item.id
                    ? "user-nav-item-active"
                    : ""
                }`}
                onClick={() =>
                  handleSectionChange(item.id)
                }
              >
                <Icon size={20} />

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          className="user-logout"
          onClick={handleLogout}
        >
          <LogOut size={20} />

          Logout
        </button>
      </aside>

      {/* ==================================================
          MAIN
      ================================================== */}

      <main className="user-main">
        {/* ==================================================
            TOPBAR
        ================================================== */}

        <header className="user-topbar">
          <div className="user-topbar-left">
            <button
              className="user-menu-button"
              onClick={() =>
                setSidebarOpen(true)
              }
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <span className="user-page-label">
                ✨ MY SPIRITUAL JOURNEY
              </span>

              <h1>
                {activeSection === "overview" &&
                  "Dashboard Overview"}

                {activeSection === "bookings" &&
                  "My Session Bookings"}

                {activeSection === "courses" &&
                  "My Courses"}

                {activeSection === "learning" &&
                  "My Learning"}

                {activeSection === "profile" &&
                  "My Profile"}
              </h1>
            </div>
          </div>

          <div className="user-profile">
            <div className="user-avatar">
              {storedUser?.fullName
                ?.charAt(0)
                ?.toUpperCase() || "U"}
            </div>

            <div>
              <strong>
                {storedUser?.fullName || "User"}
              </strong>

              <span>Student / User</span>
            </div>
          </div>
        </header>

        {/* ==================================================
            STATUS NOTIFICATION
        ================================================== */}

        {notification && (
          <div
            style={{
              margin: "24px 40px 0",

              padding: "18px 20px",

              borderRadius: "16px",

              border:
                notification.type ===
                "confirmed"
                  ? "1px solid #ccebd7"
                  : "1px solid #f1d4d4",

              background:
                notification.type ===
                "confirmed"
                  ? "#f1fbf5"
                  : "#fff5f5",

              display: "flex",

              alignItems: "flex-start",

              gap: "13px",
            }}
          >
            {notification.type ===
            "confirmed" ? (
              <CheckCircle2
                size={23}
                color="#299452"
              />
            ) : (
              <XCircle
                size={23}
                color="#c44b4b"
              />
            )}

            <div
              style={{
                flex: 1,
              }}
            >
              <strong
                style={{
                  display: "block",

                  marginBottom: "5px",

                  color:
                    notification.type ===
                    "confirmed"
                      ? "#247b43"
                      : "#b44040",
                }}
              >
                {notification.type ===
                "confirmed"
                  ? "Your session has been confirmed"
                  : "Your session has been cancelled"}
              </strong>

              <span
                style={{
                  display: "block",

                  fontSize: "13px",

                  color: "#756979",

                  lineHeight: 1.5,
                }}
              >
                {notification.booking.service}

                {" • "}

                {formatDate(
                  notification.booking
                    .booking_date,
                )}

                {" • "}

                {formatTime(
                  notification.booking
                    .booking_time,
                )}
              </span>
            </div>

            <button
              onClick={closeNotification}
              style={{
                border: "none",

                background: "transparent",

                cursor: "pointer",

                color: "#8a7d91",
              }}
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* ==================================================
            ENROLLMENT MESSAGE
        ================================================== */}

        {enrollmentMessage && (
          <div
            style={{
              margin: "24px 40px 0",

              padding: "16px 20px",

              borderRadius: "16px",

              background:
                enrollmentMessageType ===
                "success"
                  ? "#f1fbf5"
                  : "#fff5f5",

              border:
                enrollmentMessageType ===
                "success"
                  ? "1px solid #ccebd7"
                  : "1px solid #f1d4d4",

              color:
                enrollmentMessageType ===
                "success"
                  ? "#247b43"
                  : "#b44040",

              display: "flex",

              alignItems: "center",

              gap: "10px",
            }}
          >
            {enrollmentMessageType ===
            "success" ? (
              <CheckCircle2 size={20} />
            ) : (
              <XCircle size={20} />
            )}

            <span>{enrollmentMessage}</span>

            <button
              onClick={() => {
                setEnrollmentMessage("");

                setEnrollmentMessageType("");
              }}
              style={{
                marginLeft: "auto",

                border: "none",

                background: "transparent",

                cursor: "pointer",

                color: "#756979",
              }}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ==================================================
            PAYMENT SUCCESS MESSAGE
        ================================================== */}

        {paymentMessage && (
          <div
            style={{
              margin: "24px 40px 0",

              padding: "16px 20px",

              borderRadius: "16px",

              background: "#f1fbf5",

              border: "1px solid #ccebd7",

              color: "#247b43",

              display: "flex",

              alignItems: "center",

              gap: "10px",
            }}
          >
            <CheckCircle2 size={20} />

            <span>{paymentMessage}</span>

            <button
              onClick={() =>
                setPaymentMessage("")
              }
              style={{
                marginLeft: "auto",

                border: "none",

                background: "transparent",

                cursor: "pointer",

                color: "#756979",
              }}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ==================================================
            PAYMENT ERROR MESSAGE
        ================================================== */}

        {paymentError && (
          <div
            style={{
              margin: "24px 40px 0",

              padding: "16px 20px",

              borderRadius: "16px",

              background: "#fff5f5",

              border: "1px solid #f1d4d4",

              color: "#b44040",

              display: "flex",

              alignItems: "center",

              gap: "10px",
            }}
          >
            <XCircle size={20} />

            <span>{paymentError}</span>

            <button
              onClick={() =>
                setPaymentError("")
              }
              style={{
                marginLeft: "auto",

                border: "none",

                background: "transparent",

                cursor: "pointer",

                color: "#756979",
              }}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* ==================================================
            OVERVIEW
        ================================================== */}

        {activeSection === "overview" && (
          <section className="user-content">
            <div className="user-welcome-card">
              <div>
                <span className="user-small-badge">
                  ✨ Welcome Back
                </span>

                <h2>
                  Welcome,{" "}
                  {storedUser?.fullName ||
                    "Beautiful Soul"}
                </h2>

                <p>
                  Continue your spiritual
                  journey, book a session,
                  explore courses and track
                  your learning.
                </p>

                <button
                  className="user-primary-btn"
                  onClick={() =>
                    navigate("/book-session")
                  }
                >
                  <Plus size={17} />

                  Book a Session
                </button>
              </div>

              <div className="user-welcome-icon">
                ✨
              </div>
            </div>

            {/* ==================================================
                STATISTICS
            ================================================== */}

            <div className="user-stat-grid">
              <div className="user-stat-card">
                <div className="user-stat-icon">
                  <CalendarCheck size={24} />
                </div>

                <div>
                  <span>Total Bookings</span>

                  <strong>
                    {bookingStats.totalBookings}
                  </strong>
                </div>
              </div>

              <div className="user-stat-card">
                <div className="user-stat-icon">
                  <Clock3 size={24} />
                </div>

                <div>
                  <span>Pending</span>

                  <strong>
                    {bookingStats.pendingBookings}
                  </strong>
                </div>
              </div>

              <div className="user-stat-card">
                <div className="user-stat-icon">
                  <CheckCircle2 size={24} />
                </div>

                <div>
                  <span>Confirmed</span>

                  <strong>
                    {bookingStats.confirmedBookings}
                  </strong>
                </div>
              </div>

              <div className="user-stat-card">
                <div className="user-stat-icon">
                  <XCircle size={24} />
                </div>

                <div>
                  <span>Cancelled</span>

                  <strong>
                    {bookingStats.cancelledBookings}
                  </strong>
                </div>
              </div>
            </div>

            {/* ==================================================
                COURSE SUMMARY
            ================================================== */}

            {enrollments.length > 0 && (
              <div className="user-section-card">
                <div className="user-section-heading">
                  <div>
                    <h3>My Courses</h3>

                    <p>
                      Track your course
                      enrollment and learning
                      access.
                    </p>
                  </div>

                  <button
                    className="user-outline-btn"
                    onClick={() =>
                      handleSectionChange(
                        "courses",
                      )
                    }
                  >
                    View Courses
                  </button>
                </div>

                <div className="user-booking-list">
                  {enrollments
                    .slice(0, 3)
                    .map((enrollment) => (
                      <div
                        className="user-booking-item"
                        key={enrollment.id}
                      >
                        <div className="user-booking-icon">
                          <GraduationCap
                            size={19}
                          />
                        </div>

                        <div className="user-booking-info">
                          <strong>
                            {
                              enrollment.course_title
                            }
                          </strong>

                          <span>
                            {enrollment.status ===
                              "approved" &&
                            enrollment.isPaid
                              ? "Paid • Course Available"
                              : getCourseStatusLabel(
                                  enrollment.status,
                                )}
                          </span>
                        </div>

                        {enrollment.status ===
                          "approved" &&
                          enrollment.isPaid && (
                            <button
                              className="user-outline-btn"
                              onClick={() =>
                                navigate(
                                  `/user/course/${enrollment.course_id}`,
                                )
                              }
                            >
                              Continue →
                            </button>
                          )}

                        {enrollment.status ===
                          "approved" &&
                          !enrollment.isPaid && (
                            <button
                              className="user-outline-btn"
                              onClick={() =>
                                handleCoursePayment(
                                  enrollment,
                                )
                              }
                              disabled={
                                payingEnrollmentId ===
                                enrollment.id
                              }
                            >
                              {payingEnrollmentId ===
                              enrollment.id
                                ? "Processing..."
                                : "Pay Now"}
                            </button>
                          )}
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* ==================================================
                RECENT BOOKINGS
            ================================================== */}

            <div className="user-section-card">
              <div className="user-section-heading">
                <div>
                  <h3>
                    Recent Session Bookings
                  </h3>

                  <p>
                    Track the latest status of
                    your session requests.
                  </p>
                </div>

                <button
                  className="user-outline-btn"
                  onClick={() =>
                    handleSectionChange(
                      "bookings",
                    )
                  }
                >
                  View All
                </button>
              </div>

              {loading ? (
                <div className="user-empty-state">
                  <div className="user-loader"></div>

                  <p>
                    Loading your bookings...
                  </p>
                </div>
              ) : error ? (
                <div className="user-empty-state">
                  <CalendarCheck size={38} />

                  <h4>
                    Unable to load bookings
                  </h4>

                  <p>{error}</p>

                  <button
                    className="user-primary-btn"
                    onClick={() =>
                      fetchMyBookings(true)
                    }
                  >
                    <RefreshCw size={16} />

                    Try Again
                  </button>
                </div>
              ) : bookings.length === 0 ? (
                <div className="user-empty-state">
                  <CalendarCheck size={38} />

                  <h4>No bookings yet</h4>

                  <p>
                    You haven't booked a
                    spiritual session yet.
                  </p>

                  <button
                    className="user-primary-btn"
                    onClick={() =>
                      navigate("/book-session")
                    }
                  >
                    <Plus size={16} />

                    Book Your First Session
                  </button>
                </div>
              ) : (
                <div className="user-booking-list">
                  {bookings
                    .slice(0, 5)
                    .map((booking) => (
                      <div
                        className="user-booking-item"
                        key={booking.id}
                      >
                        <div className="user-booking-icon">
                          <CalendarCheck
                            size={19}
                          />
                        </div>

                        <div className="user-booking-info">
                          <strong>
                            {booking.service}
                          </strong>

                          <span>
                            {formatDate(
                              booking.booking_date,
                            )}

                            {" • "}

                            {formatTime(
                              booking.booking_time,
                            )}
                          </span>
                        </div>

                        <span
                          className={`user-status user-status-${booking.status}`}
                        >
                          {getStatusLabel(
                            booking.status,
                          )}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================================================
            BOOKINGS
        ================================================== */}

        {activeSection === "bookings" && (
          <section className="user-content">
            <div className="user-book-session-card">
              <div>
                <span>
                  ✨ Spiritual Healing
                </span>

                <h2>
                  Book Your Next Session
                </h2>

                <p>
                  Choose a service and
                  schedule a time that works
                  for you.
                </p>
              </div>

              <button
                className="user-primary-btn"
                onClick={() =>
                  navigate("/book-session")
                }
              >
                <Plus size={17} />

                Book a Session
              </button>
            </div>

            <div className="user-section-card">
              <div className="user-section-heading">
                <div>
                  <h3>
                    All My Bookings
                  </h3>

                  <p>
                    Your complete session
                    booking history.
                  </p>
                </div>

                <button
                  className="user-outline-btn"
                  onClick={() =>
                    fetchMyBookings(true)
                  }
                >
                  <RefreshCw size={15} />

                  {refreshing
                    ? "Refreshing..."
                    : "Refresh"}
                </button>
              </div>

              {loading ? (
                <div className="user-empty-state">
                  <div className="user-loader"></div>

                  <p>
                    Loading bookings...
                  </p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="user-empty-state">
                  <CalendarCheck size={42} />

                  <h4>
                    No session bookings
                  </h4>

                  <p>
                    Your booked sessions will
                    appear here.
                  </p>
                </div>
              ) : (
                <div className="user-full-booking-list">
                  {bookings.map((booking) => (
                    <div
                      className="user-full-booking"
                      key={booking.id}
                    >
                      <div className="user-full-booking-left">
                        <div className="user-booking-icon">
                          <CalendarCheck
                            size={20}
                          />
                        </div>

                        <div>
                          <h4>
                            {booking.service}
                          </h4>

                          <p>
                            {formatDate(
                              booking.booking_date,
                            )}

                            {" • "}

                            {formatTime(
                              booking.booking_time,
                            )}
                          </p>

                          <span>
                            Booking #{booking.id}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`user-status user-status-${booking.status}`}
                      >
                        {getStatusLabel(
                          booking.status,
                        )}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================================================
            COURSES
        ================================================== */}

        {activeSection === "courses" && (
          <section className="user-content">
            <div className="user-section-card">
              <div className="user-section-heading">
                <div>
                  <h3>
                    Enrolled Courses
                  </h3>

                  <p>
                    View your enrollment
                    requests and course access
                    status.
                  </p>
                </div>

                <button
                  className="user-outline-btn"
                  onClick={() =>
                    fetchMyEnrollments(true)
                  }
                >
                  <RefreshCw size={15} />

                  {enrollmentRefreshing
                    ? "Refreshing..."
                    : "Refresh"}
                </button>
              </div>

              {/* ==================================================
                  LOADING
              ================================================== */}

              {enrollmentLoading ? (
                <div className="user-empty-state">
                  <div className="user-loader"></div>

                  <p>
                    Loading your courses...
                  </p>
                </div>
              ) : enrollmentError ? (
                <div className="user-empty-state">
                  <GraduationCap size={42} />

                  <h4>
                    Unable to load courses
                  </h4>

                  <p>
                    {enrollmentError}
                  </p>

                  <button
                    className="user-primary-btn"
                    onClick={() =>
                      fetchMyEnrollments(true)
                    }
                  >
                    <RefreshCw size={16} />

                    Try Again
                  </button>
                </div>
              ) : enrollments.length === 0 ? (
                <div className="user-empty-state">
                  <GraduationCap size={42} />

                  <h4>
                    No course enrollments yet
                  </h4>

                  <p>
                    Explore our courses and
                    submit an enrollment request
                    to begin your learning
                    journey.
                  </p>

                  <button
                    className="user-primary-btn"
                    onClick={() =>
                      navigate("/courses")
                    }
                  >
                    <GraduationCap size={16} />

                    Explore Courses
                  </button>
                </div>
              ) : (
                <div className="user-course-grid">
                  {enrollments.map(
                    (enrollment) => (
                      <div
                        className="user-course-card"
                        key={enrollment.id}
                      >
                        <div className="user-course-icon">
                          <GraduationCap
                            size={23}
                          />
                        </div>

                        <h3>
                          {
                            enrollment.course_title
                          }
                        </h3>

                        <p>
                          Course enrollment
                          status and access
                          information.
                        </p>

                        {/* ==================================================
                            PENDING
                        ================================================== */}

                        {enrollment.status ===
                          "pending" && (
                          <div
                            style={{
                              display: "flex",

                              alignItems:
                                "center",

                              gap: "8px",

                              marginTop:
                                "12px",

                              color: "#9a6a18",

                              fontSize: "14px",

                              fontWeight: "600",
                            }}
                          >
                            <Clock size={17} />

                            Pending Approval
                          </div>
                        )}

                        {/* ==================================================
                            REJECTED
                        ================================================== */}

                        {enrollment.status ===
                          "rejected" && (
                          <div
                            style={{
                              display: "flex",

                              alignItems:
                                "center",

                              gap: "8px",

                              marginTop:
                                "12px",

                              color: "#b44040",

                              fontSize: "14px",

                              fontWeight: "600",
                            }}
                          >
                            <XCircle size={17} />

                            Enrollment Rejected
                          </div>
                        )}

                        {/* ==================================================
                            APPROVED + PAID
                        ================================================== */}

                        {enrollment.status ===
                          "approved" &&
                          enrollment.isPaid && (
                            <div
                              style={{
                                display: "flex",

                                alignItems:
                                  "center",

                                gap: "8px",

                                marginTop:
                                  "12px",

                                color:
                                  "#247b43",

                                fontSize:
                                  "14px",

                                fontWeight:
                                  "600",
                              }}
                            >
                              <CheckCircle2
                                size={17}
                              />

                              Course Paid &
                              Available
                            </div>
                          )}

                        {/* ==================================================
                            APPROVED + NOT PAID
                        ================================================== */}

                        {enrollment.status ===
                          "approved" &&
                          !enrollment.isPaid && (
                            <div
                              style={{
                                display: "flex",

                                alignItems:
                                  "center",

                                gap: "8px",

                                marginTop:
                                  "12px",

                                color:
                                  "#9a6a18",

                                fontSize:
                                  "14px",

                                fontWeight:
                                  "600",
                              }}
                            >
                              <Clock size={17} />

                              Approved -
                              Payment Required
                            </div>
                          )}

                        <div className="user-course-bottom">
                          <strong>
                            ₹
                            {Number(
                              enrollment.course_price ||
                                0,
                            ).toLocaleString(
                              "en-IN",
                            )}
                          </strong>

                          {/* ==================================================
                              APPROVED + PAID
                          ================================================== */}

                          {enrollment.status ===
                            "approved" &&
                          enrollment.isPaid ? (
                            <button
                              className="user-primary-btn"
                              onClick={() =>
                                navigate(
                                  `/user/course/${enrollment.course_id}`,
                                )
                              }
                            >
                              <BookOpen
                                size={16}
                              />

                              Continue Course
                            </button>
                          ) : enrollment.status ===
                            "approved" &&
                            !enrollment.isPaid ? (
                            /* ==================================================
                               APPROVED + NOT PAID
                            ================================================== */
                            <button
                              className="user-primary-btn"
                              onClick={() =>
                                handleCoursePayment(
                                  enrollment,
                                )
                              }
                              disabled={
                                payingEnrollmentId ===
                                enrollment.id
                              }
                            >
                              {payingEnrollmentId ===
                              enrollment.id
                                ? "Processing..."
                                : `Pay ₹${Number(
                                    enrollment.course_price ||
                                      0,
                                  ).toLocaleString(
                                    "en-IN",
                                  )}`}
                            </button>
                          ) : enrollment.status ===
                            "rejected" ? (
                            <button
                              className="user-outline-btn"
                              onClick={() =>
                                submitCourseEnrollment(
                                  {
                                    id: enrollment.course_id,

                                    title:
                                      enrollment.course_title,

                                    price:
                                      enrollment.course_price,
                                  },
                                )
                              }
                              disabled={enrolling}
                            >
                              {enrolling
                                ? "Submitting..."
                                : "Request Again"}
                            </button>
                          ) : (
                            <span
                              style={{
                                fontSize:
                                  "13px",

                                color:
                                  "#8a7d91",
                              }}
                            >
                              Waiting for
                              admin approval
                            </span>
                          )}
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================================================
            MY LEARNING
        ================================================== */}

        {activeSection === "learning" && (
          <section className="user-content">
            <div className="user-section-card">
              <div className="user-section-heading">
                <div>
                  <h3>
                    My Learning
                  </h3>

                  <p>
                    Access your courses after
                    enrollment approval and
                    successful payment.
                  </p>
                </div>

                <button
                  className="user-outline-btn"
                  onClick={() =>
                    fetchMyEnrollments(true)
                  }
                >
                  <RefreshCw size={15} />

                  {enrollmentRefreshing
                    ? "Refreshing..."
                    : "Refresh"}
                </button>
              </div>

              {enrollmentLoading ? (
                <div className="user-empty-state">
                  <div className="user-loader"></div>

                  <p>
                    Loading your learning...
                  </p>
                </div>
              ) : approvedEnrollments.length ===
                0 ? (
                <div className="user-empty-state">
                  <BookOpen size={42} />

                  <h4>
                    No paid courses yet
                  </h4>

                  <p>
                    Your course content will
                    appear here after the
                    administrator approves your
                    enrollment and your payment
                    is successfully completed.
                  </p>

                  {pendingEnrollments.length >
                    0 && (
                    <p
                      style={{
                        color: "#9a6a18",

                        fontWeight: "600",
                      }}
                    >
                      You have{" "}
                      {
                        pendingEnrollments.length
                      }{" "}
                      course enrollment
                      {pendingEnrollments.length >
                      1
                        ? "s"
                        : ""}{" "}
                      waiting for approval.
                    </p>
                  )}

                  {enrollments.some(
                    (item) =>
                      item.status ===
                        "approved" &&
                      !item.isPaid,
                  ) && (
                    <p
                      style={{
                        color: "#9a6a18",

                        fontWeight: "600",
                      }}
                    >
                      You have an approved
                      course waiting for
                      payment.
                    </p>
                  )}

                  <button
                    className="user-outline-btn"
                    onClick={() =>
                      handleSectionChange(
                        "courses",
                      )
                    }
                  >
                    View My Enrollments
                  </button>
                </div>
              ) : (
                <div className="user-course-grid">
                  {approvedEnrollments.map(
                    (enrollment) => (
                      <div
                        className="user-course-card"
                        key={enrollment.id}
                      >
                        <div className="user-course-icon">
                          <BookOpen size={23} />
                        </div>

                        <h3>
                          {
                            enrollment.course_title
                          }
                        </h3>

                        <p>
                          Your enrollment has
                          been approved and your
                          payment is complete. You
                          can now access the course
                          content.
                        </p>

                        <div className="user-course-bottom">
                          <strong>
                            Paid
                          </strong>

                          <button
                            className="user-primary-btn"
                            onClick={() =>
                              navigate(
                                `/user/course/${enrollment.course_id}`,
                              )
                            }
                          >
                            <BookOpen
                              size={16}
                            />

                            Continue Course
                          </button>
                        </div>
                      </div>
                    ),
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================================================
            PROFILE
        ================================================== */}

        {activeSection === "profile" && (
          <section className="user-content">
            <div className="user-section-card">
              <div className="user-section-heading">
                <div>
                  <h3>
                    My Profile
                  </h3>

                  <p>
                    Your account information.
                  </p>
                </div>
              </div>

              <div className="user-profile-card">
                <div className="user-profile-large-avatar">
                  {storedUser?.fullName
                    ?.charAt(0)
                    ?.toUpperCase() || "U"}
                </div>

                <div className="user-profile-details">
                  <div>
                    <span>
                      Full Name
                    </span>

                    <strong>
                      {storedUser?.fullName ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Email Address
                    </span>

                    <strong>
                      {storedUser?.email ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Mobile Number
                    </span>

                    <strong>
                      {storedUser?.mobile ||
                        "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Account Type
                    </span>

                    <strong>
                      User
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default UserDashboard;