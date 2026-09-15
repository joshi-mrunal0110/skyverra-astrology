import { useEffect, useState } from "react";
import {
  Plus,
  Edit3,
  Trash2,
  GraduationCap,
  X,
  Check,
  Power,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const CourseManagement = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [formData, setFormData] = useState({
    course_id: "",
    title: "",
    description: "",
    price: "",
    duration: "",
    mode: "",
    image_url: "",
    status: "active",
  });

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

  const fetchCourses = async () => {
    try {
      setLoading(true);

      const token = getToken();

      const response = await fetch(`${API_URL}/courses`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to load courses."
        );
      }

      setCourses(data.courses || []);
    } catch (error) {
      console.error("FETCH COURSES ERROR:", error);
      showMessage(
        error.message || "Unable to load courses.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const resetForm = () => {
    setFormData({
      course_id: "",
      title: "",
      description: "",
      price: "",
      duration: "",
      mode: "",
      image_url: "",
      status: "active",
    });

    setEditingCourse(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (course) => {
    setEditingCourse(course);

    setFormData({
      course_id: course.course_id || "",
      title: course.title || "",
      description: course.description || "",
      price: course.price ?? "",
      duration: course.duration || "",
      mode: course.mode || "",
      image_url: course.image_url || "",
      status: course.status || "active",
    });

    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    resetForm();
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.course_id.trim()) {
      showMessage("Course ID is required.", "error");
      return;
    }

    if (!formData.title.trim()) {
      showMessage("Course title is required.", "error");
      return;
    }

    try {
      setSaving(true);

      const token = getToken();

      const url = editingCourse
        ? `${API_URL}/courses/${editingCourse.id}`
        : `${API_URL}/courses`;

      const method = editingCourse ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          courseId: formData.course_id.trim(),
          title: formData.title.trim(),
          description: formData.description.trim(),
          price: Number(formData.price) || 0,
          duration: formData.duration.trim(),
          mode: formData.mode.trim(),
          imageUrl: formData.image_url.trim(),
          status: formData.status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            `Failed to ${
              editingCourse ? "update" : "create"
            } course.`
        );
      }

      showMessage(
        editingCourse
          ? "Course updated successfully."
          : "Course added successfully."
      );

      closeModal();
      fetchCourses();
    } catch (error) {
      console.error("SAVE COURSE ERROR:", error);

      showMessage(
        error.message || "Unable to save course.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${course.title}"?`
    );

    if (!confirmed) return;

    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/courses/${course.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to remove course."
        );
      }

      showMessage("Course removed successfully.");
      fetchCourses();
    } catch (error) {
      console.error("DELETE COURSE ERROR:", error);

      showMessage(
        error.message || "Unable to remove course.",
        "error"
      );
    }
  };

  const toggleStatus = async (course) => {
    const newStatus =
      course.status === "active" ? "inactive" : "active";

    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/courses/${course.id}/status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update course status."
        );
      }

      showMessage(
        `Course ${
          newStatus === "active"
            ? "activated"
            : "deactivated"
        } successfully.`
      );

      fetchCourses();
    } catch (error) {
      console.error("STATUS UPDATE ERROR:", error);

      showMessage(
        error.message || "Unable to update course status.",
        "error"
      );
    }
  };

  const formatPrice = (price) => {
    return `₹${Number(price || 0).toLocaleString("en-IN")}`;
  };

  return (
    <section className="admin-content">

      <div className="admin-section-card">

        <div className="admin-section-heading">

          <div>
            <h3>Course Management</h3>

            <p>
              Add, update and manage the courses
              offered by Freya Soul Star Galaxy.
            </p>
          </div>

          <button
            className="admin-primary-btn"
            onClick={openAddModal}
          >
            <Plus size={18} />
            Add Course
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

        {loading ? (

          <div className="admin-empty-state">
            <div className="booking-loader"></div>

            <p>Loading courses...</p>
          </div>

        ) : courses.length === 0 ? (

          <div className="admin-empty-state">

            <GraduationCap size={42} />

            <h4>No courses added yet</h4>

            <p>
              Add your first course using the
              "Add Course" button above.
            </p>

          </div>

        ) : (

          <div className="course-admin-list">

            {courses.map((course) => (

              <div
                className="course-admin-card"
                key={course.id}
              >

                <div className="course-admin-icon">
                  <GraduationCap size={22} />
                </div>

                <div className="course-admin-info">

                  <div className="course-admin-title-row">

                    <h4>{course.title}</h4>

                    <span
                      className={`course-admin-status ${
                        course.status === "active"
                          ? "course-status-active"
                          : "course-status-inactive"
                      }`}
                    >
                      {course.status}
                    </span>

                  </div>

                  <p>
                    {course.description ||
                      "No course description added."}
                  </p>

                  <div className="course-admin-meta">

                    <span>
                      ID: {course.course_id}
                    </span>

                    <span>
                      {formatPrice(course.price)}
                    </span>

                    {course.duration && (
                      <span>
                        {course.duration}
                      </span>
                    )}

                    {course.mode && (
                      <span>
                        {course.mode}
                      </span>
                    )}

                  </div>

                </div>

                <div className="course-admin-actions">

                  <button
                    className="course-action-edit"
                    onClick={() =>
                      openEditModal(course)
                    }
                    title="Edit course"
                  >
                    <Edit3 size={17} />
                  </button>

                  <button
                    className="course-action-status"
                    onClick={() =>
                      toggleStatus(course)
                    }
                    title={
                      course.status === "active"
                        ? "Deactivate course"
                        : "Activate course"
                    }
                  >
                    <Power size={17} />
                  </button>

                  <button
                    className="course-action-delete"
                    onClick={() =>
                      handleDelete(course)
                    }
                    title="Delete course"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

            ))}

          </div>

        )}

      </div>

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div className="course-admin-modal-overlay">

          <div className="course-admin-modal">

            <div className="course-admin-modal-header">

              <div>
                <h3>
                  {editingCourse
                    ? "Edit Course"
                    : "Add New Course"}
                </h3>

                <p>
                  Enter the course information below.
                </p>
              </div>

              <button
                className="course-admin-modal-close"
                onClick={closeModal}
              >
                <X size={20} />
              </button>

            </div>

            <form
              className="course-admin-form"
              onSubmit={handleSubmit}
            >

              <div className="course-form-grid">

                <div className="course-form-group">
                  <label>Course ID</label>

                  <input
                    type="text"
                    name="course_id"
                    value={formData.course_id}
                    onChange={handleChange}
                    placeholder="e.g. spiritual-healing"
                    disabled={Boolean(editingCourse)}
                  />
                </div>

                <div className="course-form-group">
                  <label>Course Title</label>

                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="Enter course title"
                  />
                </div>

              </div>

              <div className="course-form-group">

                <label>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Enter course description"
                  rows="4"
                />

              </div>

              <div className="course-form-grid">

                <div className="course-form-group">
                  <label>Price</label>

                  <input
                    type="number"
                    name="price"
                    min="0"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="5000"
                  />
                </div>

                <div className="course-form-group">
                  <label>Duration</label>

                  <input
                    type="text"
                    name="duration"
                    value={formData.duration}
                    onChange={handleChange}
                    placeholder="e.g. 6 Weeks"
                  />
                </div>

              </div>

              <div className="course-form-grid">

                <div className="course-form-group">
                  <label>Mode</label>

                  <input
                    type="text"
                    name="mode"
                    value={formData.mode}
                    onChange={handleChange}
                    placeholder="Online / Offline / Both"
                  />
                </div>

                <div className="course-form-group">
                  <label>Status</label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="active">
                      Active
                    </option>

                    <option value="inactive">
                      Inactive
                    </option>
                  </select>
                </div>

              </div>

              <div className="course-form-group">

                <label>Course Image URL</label>

                <input
                  type="text"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="Optional image URL"
                />

              </div>

              <div className="course-admin-modal-actions">

                <button
                  type="button"
                  className="admin-outline-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-primary-btn"
                  disabled={saving}
                >
                  <Check size={17} />

                  {saving
                    ? "Saving..."
                    : editingCourse
                    ? "Update Course"
                    : "Add Course"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </section>
  );
};

export default CourseManagement;