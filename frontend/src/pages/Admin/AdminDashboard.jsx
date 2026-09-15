import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SessionBookings from "./SessionBookings";
import CourseManagement from "./CourseManagement";
import CourseEnrollments from "./CourseEnrollments";
import GalleryManagement from "./GalleryManagement";

import {
  LayoutDashboard,
  Images,
  GraduationCap,
  CalendarCheck,
  Users,
  LogOut,
  Menu,
  X,
  Plus,
  Clock3,
  Image,
} from "lucide-react";

import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ======================================================
  // BOOKING DASHBOARD STATE
  // ======================================================

  const [dashboardLoading, setDashboardLoading] = useState(false);

  const [bookingStats, setBookingStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
  });

  const [recentBookings, setRecentBookings] = useState([]);

  // ======================================================
  // STORED ADMIN
  // ======================================================

  const storedUser =
    JSON.parse(localStorage.getItem("user")) ||
    JSON.parse(sessionStorage.getItem("user"));

  // ======================================================
  // TOKEN
  // ======================================================

  const getToken = () => {
    return localStorage.getItem("token") || sessionStorage.getItem("token");
  };

  // ======================================================
  // FETCH BOOKING SUMMARY
  // ======================================================

  const fetchBookingSummary = async () => {
    try {
      setDashboardLoading(true);

      const token = getToken();

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(`${API_URL}/bookings/summary`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        navigate("/login");
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch booking summary.");
      }

      setBookingStats(
        data.stats || {
          totalBookings: 0,
          pendingBookings: 0,
          confirmedBookings: 0,
          cancelledBookings: 0,
        },
      );

      setRecentBookings(data.recentBookings || []);
    } catch (error) {
      console.error("FETCH BOOKING SUMMARY ERROR:", error);
    } finally {
      setDashboardLoading(false);
    }
  };

  // ======================================================
  // LOAD BOOKING DATA
  // ======================================================

  useEffect(() => {
    fetchBookingSummary();
  }, []);

  // ======================================================
  // SECTION CHANGE
  // ======================================================

  const handleSectionChange = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);

    if (section === "overview") {
      fetchBookingSummary();
    }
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
  // MENU
  // ======================================================

  const menuItems = [
    {
      id: "overview",
      label: "Dashboard",
      icon: LayoutDashboard,
    },
    {
      id: "gallery",
      label: "Gallery",
      icon: Images,
    },
    {
      id: "courses",
      label: "Courses",
      icon: GraduationCap,
    },
    {
      id: "enrollments",
      label: "Course Enrollments",
      icon: GraduationCap,
    },
    {
      id: "bookings",
      label: "Bookings",
      icon: CalendarCheck,
    },
  ];

  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div className="admin-dashboard">
      {/* ==================================================
          SIDEBAR
      ================================================== */}

      <aside
        className={`admin-sidebar ${sidebarOpen ? "admin-sidebar-open" : ""}`}
      >
        <div className="admin-sidebar-header">
          <div>
            <span className="admin-logo-mark">✨</span>

            <div>
              <h2>Freya Soul Star</h2>
              <p>Admin Panel</p>
            </div>
          </div>

          <button
            className="admin-sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="admin-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`admin-nav-item ${
                  activeSection === item.id ? "admin-nav-item-active" : ""
                }`}
                onClick={() => handleSectionChange(item.id)}
              >
                <Icon size={20} />

                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button className="admin-logout" onClick={handleLogout}>
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* ==================================================
          MAIN
      ================================================== */}

      <main className="admin-main">
        {/* ==================================================
            TOPBAR
        ================================================== */}

        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              className="admin-menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={24} />
            </button>

            <div>
              <span className="admin-page-label">✨ Administration</span>

              <h1>
                {activeSection === "overview" && "Dashboard Overview"}

                {activeSection === "gallery" && "Gallery Management"}

                {activeSection === "courses" && "Course Management"}

                {activeSection === "enrollments" && "Course Enrollments"}

                {activeSection === "bookings" && "Session Bookings"}
              </h1>
            </div>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {storedUser?.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div>
              <strong>{storedUser?.fullName || "Administrator"}</strong>

              <span>Admin</span>
            </div>
          </div>
        </header>

        {/* ==================================================
            OVERVIEW
        ================================================== */}

        {activeSection === "overview" && (
          <section className="admin-content">
            <div className="admin-welcome-card">
              <div>
                <span className="admin-small-badge">✨ Welcome Back</span>

                <h2>Manage Freya Soul Star Galaxy</h2>

                <p>
                  Manage your courses, gallery, students and session bookings
                  from one place.
                </p>
              </div>

              <div className="admin-welcome-icon">✨</div>
            </div>

            {/* STATS */}

            <div className="admin-stat-grid">
              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <CalendarCheck size={24} />
                </div>

                <div>
                  <span>Total Bookings</span>

                  <strong>
                    {dashboardLoading ? "..." : bookingStats.totalBookings}
                  </strong>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <GraduationCap size={24} />
                </div>

                <div>
                  <span>Active Courses</span>
                  <strong>0</strong>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <Clock3 size={24} />
                </div>

                <div>
                  <span>Pending Bookings</span>

                  <strong>
                    {dashboardLoading ? "..." : bookingStats.pendingBookings}
                  </strong>
                </div>
              </div>

              <div className="admin-stat-card">
                <div className="admin-stat-icon">
                  <Users size={24} />
                </div>

                <div>
                  <span>Total Students</span>
                  <strong>0</strong>
                </div>
              </div>
            </div>

            {/* RECENT BOOKINGS */}

            <div className="admin-section-card">
              <div className="admin-section-heading">
                <div>
                  <h3>Recent Session Requests</h3>

                  <p>Latest session booking requests will appear here.</p>
                </div>

                <button
                  onClick={() => setActiveSection("bookings")}
                  className="admin-outline-btn"
                >
                  View All
                </button>
              </div>

              {dashboardLoading ? (
                <div className="admin-empty-state">
                  <div className="booking-loader"></div>

                  <p>Loading recent bookings...</p>
                </div>
              ) : recentBookings.length === 0 ? (
                <div className="admin-empty-state">
                  <CalendarCheck size={38} />

                  <h4>No bookings yet</h4>

                  <p>
                    New session booking requests will automatically appear here.
                  </p>
                </div>
              ) : (
                <div className="admin-recent-bookings">
                  {recentBookings.map((booking) => (
                    <div className="admin-recent-booking" key={booking.id}>
                      <div className="admin-recent-booking-icon">
                        <CalendarCheck size={18} />
                      </div>

                      <div className="admin-recent-booking-info">
                        <strong>{booking.full_name}</strong>

                        <span>{booking.service}</span>

                        <small>
                          {new Date(booking.booking_date).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}

                          {" • "}

                          {booking.booking_time?.substring(0, 5)}
                        </small>
                      </div>

                      <span
                        className={`admin-recent-status admin-status-${booking.status}`}
                      >
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================================================
            GALLERY
        ================================================== */}

        {activeSection === "gallery" && <GalleryManagement />}

        {/* ==================================================
            COURSES
        ================================================== */}

        {activeSection === "courses" && <CourseManagement />}

        {/* ==================================================
            COURSE ENROLLMENTS
        ================================================== */}

        {activeSection === "enrollments" && <CourseEnrollments />}

        {/* ==================================================
            BOOKINGS
        ================================================== */}

        {activeSection === "bookings" && (
          <SessionBookings onBookingChanged={fetchBookingSummary} />
        )}

      </main>
    </div>
  );
};

export default AdminDashboard;