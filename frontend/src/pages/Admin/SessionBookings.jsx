import { useEffect, useState } from "react";

import {
  CalendarCheck,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Mail,
  Phone,
  User,
  MessageSquare,
} from "lucide-react";

import "./SessionBookings.css";

const API_URL = "http://localhost:5000/api";

const SessionBookings = ({ onBookingChanged }) => {
  const [bookings, setBookings] = useState([]);

  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
  });

  const [loading, setLoading] = useState(true);

  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");

  // ======================================================
  // TOKEN
  // ======================================================

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  // ======================================================
  // FETCH BOOKINGS
  // ======================================================

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Your admin session has expired. Please login again."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/bookings`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 401 || response.status === 403) {
        setError(
          "You are not authorized to view bookings."
        );
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch bookings."
        );
      }

      const allBookings = data.bookings || [];

      setBookings(allBookings);

      // Calculate stats from returned bookings
      setStats({
        totalBookings: allBookings.length,

        pendingBookings: allBookings.filter(
          (booking) => booking.status === "pending"
        ).length,

        confirmedBookings: allBookings.filter(
          (booking) => booking.status === "confirmed"
        ).length,

        cancelledBookings: allBookings.filter(
          (booking) => booking.status === "cancelled"
        ).length,
      });
    } catch (error) {
      console.error(
        "FETCH BOOKINGS ERROR:",
        error
      );

      setError(
        error.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // INITIAL LOAD
  // ======================================================

  useEffect(() => {
    fetchBookings();
  }, []);

  // ======================================================
  // CONFIRM BOOKING
  // ======================================================

  const handleConfirm = async (id) => {
    try {
      setProcessingId(id);
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Your admin session has expired. Please login again."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/bookings/${id}/confirm`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to confirm booking."
        );
      }

      await fetchBookings();

      if (onBookingChanged) {
        onBookingChanged();
      }
    } catch (error) {
      console.error(
        "CONFIRM BOOKING ERROR:",
        error
      );

      setError(
        error.message || "Unable to confirm booking."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================================
  // CANCEL BOOKING
  // ======================================================

  const handleCancel = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setProcessingId(id);
      setError("");

      const token = getToken();

      if (!token) {
        setError(
          "Your admin session has expired. Please login again."
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/bookings/${id}/cancel`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to cancel booking."
        );
      }

      await fetchBookings();

      if (onBookingChanged) {
        onBookingChanged();
      }
    } catch (error) {
      console.error(
        "CANCEL BOOKING ERROR:",
        error
      );

      setError(
        error.message || "Unable to cancel booking."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // ======================================================
  // DATE FORMAT
  // ======================================================
  // Handles MySQL DATE values safely.
  // Avoids "Invalid Date" caused by browser parsing differences.

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "-";
    }

    try {
      const rawDate = String(dateValue).slice(0, 10);

      const parts = rawDate.split("-");

      if (parts.length !== 3) {
        return "-";
      }

      const year = Number(parts[0]);
      const month = Number(parts[1]);
      const day = Number(parts[2]);

      if (
        !year ||
        !month ||
        !day ||
        month < 1 ||
        month > 12 ||
        day < 1 ||
        day > 31
      ) {
        return "-";
      }

      // Create local date instead of relying on
      // browser parsing of YYYY-MM-DD strings.
      const localDate = new Date(
        year,
        month - 1,
        day
      );

      if (Number.isNaN(localDate.getTime())) {
        return "-";
      }

      return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(localDate);
    } catch (error) {
      console.error(
        "DATE FORMAT ERROR:",
        error
      );

      return "-";
    }
  };

  // ======================================================
  // TIME FORMAT
  // ======================================================

  const formatTime = (timeValue) => {
    if (!timeValue) {
      return "-";
    }

    try {
      const rawTime = String(timeValue);

      const timeParts = rawTime.split(":");

      if (timeParts.length < 2) {
        return "-";
      }

      const hours = Number(timeParts[0]);
      const minutes = Number(timeParts[1]);

      if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
      ) {
        return "-";
      }

      const date = new Date();

      date.setHours(
        hours,
        minutes,
        0,
        0
      );

      return date.toLocaleTimeString(
        "en-IN",
        {
          hour: "2-digit",
          minute: "2-digit",
        }
      );
    } catch (error) {
      console.error(
        "TIME FORMAT ERROR:",
        error
      );

      return "-";
    }
  };

  // ======================================================
  // LOADING
  // ======================================================

  if (loading) {
    return (
      <section className="admin-content">
        <div className="booking-management-card">

          <div className="booking-header">
            <div>
              <span className="booking-badge">
                ✨ Booking Management
              </span>

              <h2>
                Session Bookings
              </h2>

              <p>
                View and manage all customer
                session requests from one place.
              </p>
            </div>
          </div>

          <div className="booking-loading">
            <div className="booking-loader"></div>

            <p>
              Loading session bookings...
            </p>
          </div>

        </div>
      </section>
    );
  }

  // ======================================================
  // MAIN
  // ======================================================

  return (
    <section className="admin-content">

      <div className="booking-management-card">

        {/* ==================================================
            HEADER
        ================================================== */}

        <div className="booking-header">

          <div>

            <span className="booking-badge">
              ✨ Booking Management
            </span>

            <h2>
              Session Bookings
            </h2>

            <p>
              View and manage all customer
              session requests from one place.
            </p>

          </div>

          <button
            className="booking-refresh-btn"
            onClick={fetchBookings}
            disabled={loading}
          >
            <RefreshCw size={18} />
            Refresh
          </button>

        </div>

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <div className="booking-error">
            {error}
          </div>
        )}

        {/* ==================================================
            STATS
        ================================================== */}

        <div className="booking-stats-grid">

          <div className="booking-stat-card">

            <div className="booking-stat-icon">
              <CalendarCheck size={22} />
            </div>

            <div>
              <span>Total</span>

              <strong>
                {stats.totalBookings}
              </strong>
            </div>

          </div>

          <div className="booking-stat-card">

            <div className="booking-stat-icon">
              <Clock3 size={22} />
            </div>

            <div>
              <span>Pending</span>

              <strong>
                {stats.pendingBookings}
              </strong>
            </div>

          </div>

          <div className="booking-stat-card">

            <div className="booking-stat-icon">
              <CheckCircle2 size={22} />
            </div>

            <div>
              <span>Confirmed</span>

              <strong>
                {stats.confirmedBookings}
              </strong>
            </div>

          </div>

          <div className="booking-stat-card">

            <div className="booking-stat-icon">
              <XCircle size={22} />
            </div>

            <div>
              <span>Cancelled</span>

              <strong>
                {stats.cancelledBookings}
              </strong>
            </div>

          </div>

        </div>

        {/* ==================================================
            EMPTY STATE
        ================================================== */}

        {bookings.length === 0 ? (

          <div className="booking-empty-state">

            <CalendarCheck size={48} />

            <h3>
              No session bookings yet
            </h3>

            <p>
              New customer booking requests
              will appear here automatically.
            </p>

          </div>

        ) : (

          /* ==================================================
             BOOKINGS
          ================================================== */

          <div className="booking-list">

            {bookings.map((booking) => (

              <article
                className="booking-item"
                key={booking.id}
              >

                {/* CUSTOMER */}

                <div className="booking-customer">

                  <div className="booking-customer-avatar">
                    <User size={20} />
                  </div>

                  <div>

                    <h3>
                      {booking.full_name}
                    </h3>

                    <span>
                      Booking #{booking.id}
                    </span>

                  </div>

                </div>

                {/* DETAILS */}

                <div className="booking-details">

                  <div className="booking-detail">

                    <CalendarCheck size={17} />

                    <div>
                      <span>Date</span>

                      <strong>
                        {formatDate(
                          booking.booking_date
                        )}
                      </strong>
                    </div>

                  </div>

                  <div className="booking-detail">

                    <Clock3 size={17} />

                    <div>
                      <span>Time</span>

                      <strong>
                        {formatTime(
                          booking.booking_time
                        )}
                      </strong>
                    </div>

                  </div>

                  <div className="booking-detail">

                    <span className="booking-detail-service">
                      ✨
                    </span>

                    <div>
                      <span>Service</span>

                      <strong>
                        {booking.service}
                      </strong>
                    </div>

                  </div>

                </div>

                {/* CONTACT */}

                <div className="booking-contact">

                  <div>
                    <Mail size={16} />

                    <span>
                      {booking.email}
                    </span>
                  </div>

                  <div>
                    <Phone size={16} />

                    <span>
                      {booking.mobile}
                    </span>
                  </div>

                </div>

                {/* MESSAGE */}

                {booking.message && (
                  <div className="booking-message">

                    <MessageSquare size={16} />

                    <p>
                      {booking.message}
                    </p>

                  </div>
                )}

                {/* STATUS + ACTIONS */}

                <div className="booking-actions">

                  <span
                    className={`booking-status booking-status-${booking.status}`}
                  >
                    {booking.status}
                  </span>

                  {booking.status === "pending" && (
                    <div className="booking-action-buttons">

                      <button
                        className="booking-confirm-btn"
                        onClick={() =>
                          handleConfirm(
                            booking.id
                          )
                        }
                        disabled={
                          processingId ===
                          booking.id
                        }
                      >

                        <CheckCircle2
                          size={17}
                        />

                        {processingId === booking.id
                          ? "Processing..."
                          : "Confirm"}

                      </button>

                      <button
                        className="booking-cancel-btn"
                        onClick={() =>
                          handleCancel(
                            booking.id
                          )
                        }
                        disabled={
                          processingId ===
                          booking.id
                        }
                      >

                        <XCircle
                          size={17}
                        />

                        Cancel

                      </button>

                    </div>
                  )}

                </div>

              </article>

            ))}

          </div>

        )}

      </div>

    </section>
  );
};

export default SessionBookings;