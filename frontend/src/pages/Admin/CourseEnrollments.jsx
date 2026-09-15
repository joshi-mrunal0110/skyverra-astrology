import { useEffect, useState } from "react";
import {
  GraduationCap,
  Check,
  X,
  Clock3,
  Users,
  RefreshCw,
  Search,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const CourseEnrollments = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
      setMessageType("");
    }, 3000);
  };

  const fetchEnrollments = async () => {
    try {
      setLoading(true);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/enrollments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to load course enrollments."
        );
      }

      setEnrollments(data.enrollments || []);
    } catch (error) {
      console.error(
        "FETCH ENROLLMENTS ERROR:",
        error
      );

      showMessage(
        error.message ||
          "Unable to load enrollments.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleStatusChange = async (
    enrollment,
    action
  ) => {
    const actionText =
      action === "approve"
        ? "approve"
        : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionText} this enrollment request?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(enrollment.id);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/enrollments/${enrollment.id}/${action}`,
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
          data.message ||
            `Unable to ${actionText} enrollment.`
        );
      }

      showMessage(
        action === "approve"
          ? "Course enrollment approved successfully."
          : "Course enrollment rejected successfully."
      );

      fetchEnrollments();
    } catch (error) {
      console.error(
        "ENROLLMENT STATUS ERROR:",
        error
      );

      showMessage(
        error.message ||
          `Unable to ${actionText} enrollment.`,
        "error"
      );
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "-";
    }

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString(
      "en-IN"
    )}`;
  };

  const counts = {
    all: enrollments.length,

    pending: enrollments.filter(
      (item) => item.status === "pending"
    ).length,

    approved: enrollments.filter(
      (item) => item.status === "approved"
    ).length,

    rejected: enrollments.filter(
      (item) => item.status === "rejected"
    ).length,
  };

  const filteredEnrollments =
    enrollments.filter((enrollment) => {

      const matchesStatus =
        filter === "all" ||
        enrollment.status === filter;

      const searchText = search
        .trim()
        .toLowerCase();

      if (!searchText) {
        return matchesStatus;
      }

      const studentName =
        enrollment.full_name || "";

      const email =
        enrollment.email || "";

      const course =
        enrollment.course_title || "";

      return (
        matchesStatus &&
        (
          studentName
            .toLowerCase()
            .includes(searchText) ||
          email
            .toLowerCase()
            .includes(searchText) ||
          course
            .toLowerCase()
            .includes(searchText)
        )
      );
    });

  return (
    <section className="admin-content">

      <div className="admin-section-card">

        <div className="admin-section-heading">

          <div>
            <h3>Course Enrollments</h3>

            <p>
              Review and manage student requests
              for course access.
            </p>
          </div>

          <button
            className="admin-outline-btn"
            onClick={fetchEnrollments}
            disabled={loading}
          >
            <RefreshCw
              size={17}
              className={
                loading
                  ? "admin-spin"
                  : ""
              }
            />

            Refresh
          </button>

        </div>

        {message && (
          <div
            className={`course-admin-message ${
              messageType === "error"
                ? "course-admin-message-error"
                : ""
            }`}
          >
            {message}
          </div>
        )}

        {/* SUMMARY */}

        <div className="enrollment-summary-grid">

          <button
            className={`enrollment-summary-card ${
              filter === "all"
                ? "enrollment-summary-active"
                : ""
            }`}
            onClick={() => setFilter("all")}
          >
            <div className="enrollment-summary-icon">
              <Users size={21} />
            </div>

            <div>
              <span>All Requests</span>
              <strong>{counts.all}</strong>
            </div>
          </button>

          <button
            className={`enrollment-summary-card ${
              filter === "pending"
                ? "enrollment-summary-active"
                : ""
            }`}
            onClick={() => setFilter("pending")}
          >
            <div className="enrollment-summary-icon">
              <Clock3 size={21} />
            </div>

            <div>
              <span>Pending</span>
              <strong>{counts.pending}</strong>
            </div>
          </button>

          <button
            className={`enrollment-summary-card ${
              filter === "approved"
                ? "enrollment-summary-active"
                : ""
            }`}
            onClick={() => setFilter("approved")}
          >
            <div className="enrollment-summary-icon">
              <Check size={21} />
            </div>

            <div>
              <span>Approved</span>
              <strong>{counts.approved}</strong>
            </div>
          </button>

          <button
            className={`enrollment-summary-card ${
              filter === "rejected"
                ? "enrollment-summary-active"
                : ""
            }`}
            onClick={() => setFilter("rejected")}
          >
            <div className="enrollment-summary-icon">
              <X size={21} />
            </div>

            <div>
              <span>Rejected</span>
              <strong>{counts.rejected}</strong>
            </div>
          </button>

        </div>

        {/* SEARCH + FILTER */}

        <div className="enrollment-toolbar">

          <div className="enrollment-search">

            <Search size={18} />

            <input
              type="text"
              placeholder="Search student or course..."
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

          </div>

          <select
            className="enrollment-filter"
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value)
            }
          >
            <option value="all">
              All Statuses
            </option>

            <option value="pending">
              Pending
            </option>

            <option value="approved">
              Approved
            </option>

            <option value="rejected">
              Rejected
            </option>
          </select>

        </div>

        {/* LIST */}

        {loading ? (

          <div className="admin-empty-state">

            <div className="booking-loader"></div>

            <p>
              Loading course enrollments...
            </p>

          </div>

        ) : filteredEnrollments.length === 0 ? (

          <div className="admin-empty-state">

            <GraduationCap size={42} />

            <h4>
              No enrollment requests
            </h4>

            <p>
              Student course enrollment requests
              will appear here.
            </p>

          </div>

        ) : (

          <div className="enrollment-list">

            {filteredEnrollments.map(
              (enrollment) => (

                <div
                  className="enrollment-card"
                  key={enrollment.id}
                >

                  <div className="enrollment-student-icon">
                    <Users size={21} />
                  </div>

                  <div className="enrollment-main">

                    <div className="enrollment-top-row">

                      <div>

                        <h4>
                          {enrollment.full_name ||
                            "Student"}
                        </h4>

                        <span>
                          {enrollment.email ||
                            "No email available"}
                        </span>

                      </div>

                      <span
                        className={`enrollment-status enrollment-status-${enrollment.status}`}
                      >
                        {enrollment.status}
                      </span>

                    </div>

                    <div className="enrollment-course">

                      <GraduationCap size={17} />

                      <strong>
                        {enrollment.course_title}
                      </strong>

                    </div>

                    <div className="enrollment-meta">

                      <span>
                        Price:{" "}
                        {formatPrice(
                          enrollment.course_price
                        )}
                      </span>

                      <span>
                        Requested:{" "}
                        {formatDate(
                          enrollment.requested_at
                        )}
                      </span>

                    </div>

                  </div>

                  {enrollment.status ===
                    "pending" && (

                    <div className="enrollment-actions">

                      <button
                        className="enrollment-approve-btn"
                        onClick={() =>
                          handleStatusChange(
                            enrollment,
                            "approve"
                          )
                        }
                        disabled={
                          processingId ===
                          enrollment.id
                        }
                      >
                        <Check size={16} />

                        {processingId ===
                        enrollment.id
                          ? "..."
                          : "Approve"}
                      </button>

                      <button
                        className="enrollment-reject-btn"
                        onClick={() =>
                          handleStatusChange(
                            enrollment,
                            "reject"
                          )
                        }
                        disabled={
                          processingId ===
                          enrollment.id
                        }
                      >
                        <X size={16} />
                        Reject
                      </button>

                    </div>

                  )}

                </div>

              )
            )}

          </div>

        )}

      </div>

    </section>
  );
};

export default CourseEnrollments;