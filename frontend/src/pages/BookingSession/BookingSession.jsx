import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
  const navigate = useNavigate();

  // ======================================================
  // FORM DATA
  // ======================================================

  const [formData, setFormData] = useState({
    service: "",
    date: "",
    time: "",
    fullName: "",
    email: "",
    mobile: "",
    message: "",
  });

  // ======================================================
  // STATES
  // ======================================================

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [serverError, setServerError] = useState("");

  // ======================================================
  // AUTHENTICATED USER
  // ======================================================

  const [loggedInUser, setLoggedInUser] = useState(null);

  // ======================================================
  // GET TOKEN
  // ======================================================

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
    );
  };

  // ======================================================
  // GET LOGGED-IN USER
  // ======================================================

  useEffect(() => {
    const storedUser =
      localStorage.getItem("user") ||
      sessionStorage.getItem("user");

    const token = getToken();

    if (!token || !storedUser) {
      navigate("/login", {
        replace: true,
        state: {
          from: "/book-session",
          message:
            "Please login before booking a session.",
        },
      });

      return;
    }

    try {
      const user = JSON.parse(storedUser);

      setLoggedInUser(user);

      setFormData((previous) => ({
        ...previous,
        fullName: user.fullName || "",
        email: user.email || "",
        mobile: user.mobile || "",
      }));
    } catch (error) {
      console.error(
        "USER DATA ERROR:",
        error
      );

      navigate("/login", {
        replace: true,
      });
    }
  }, [navigate]);

  // ======================================================
  // TODAY
  // ======================================================

  const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");
    const day = String(
      today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  // ======================================================
  // CONVERT TIME
  //
  // "09:00 AM" -> "09:00:00"
  // "01:00 PM" -> "13:00:00"
  // ======================================================

  const convertTimeToMySQL = (timeValue) => {
    if (!timeValue) {
      return "";
    }

    const [time, modifier] =
      timeValue.split(" ");

    let [hours, minutes] =
      time.split(":");

    hours = parseInt(hours, 10);

    if (
      modifier === "PM" &&
      hours !== 12
    ) {
      hours += 12;
    }

    if (
      modifier === "AM" &&
      hours === 12
    ) {
      hours = 0;
    }

    return `${String(hours).padStart(
      2,
      "0"
    )}:${minutes}:00`;
  };

  // ======================================================
  // CHECK WHETHER SELECTED TIME IS IN THE PAST
  // ======================================================

  const isSelectedTimePast = () => {
    if (
      !formData.date ||
      !formData.time
    ) {
      return false;
    }

    const today = new Date();

    const selectedDate =
      new Date(
        `${formData.date}T${convertTimeToMySQL(
          formData.time
        )}`
      );

    return selectedDate <= today;
  };

  // ======================================================
  // AVAILABLE TIME SLOTS
  // ======================================================

  const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 PM",
    "07:00 PM",
  ];

  // ======================================================
  // HANDLE INPUT CHANGE
  // ======================================================

  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((previous) => ({
        ...previous,
        [name]: "",
      }));
    }

    // Clear time when date changes
    if (name === "date") {
      setFormData((previous) => ({
        ...previous,
        date: value,
        time: "",
      }));

      setErrors((previous) => ({
        ...previous,
        date: "",
        time: "",
      }));
    }

    if (serverError) {
      setServerError("");
    }

    if (successMessage) {
      setSuccessMessage("");
    }
  };

  // ======================================================
  // CHECK WHETHER TIME SLOT IS PAST
  // ======================================================

  const isTimeSlotPast = (
    timeValue
  ) => {
    if (
      !formData.date ||
      !timeValue
    ) {
      return false;
    }

    const today =
      getTodayDate();

    // Future date
    if (
      formData.date > today
    ) {
      return false;
    }

    // Past date
    if (
      formData.date < today
    ) {
      return true;
    }

    // Today
    const selectedDateTime =
      new Date(
        `${formData.date}T${convertTimeToMySQL(
          timeValue
        )}`
      );

    return (
      selectedDateTime <=
      new Date()
    );
  };

  // ======================================================
  // FORM VALIDATION
  // ======================================================

  const validateForm = () => {
    const newErrors = {};

    if (!formData.service) {
      newErrors.service =
        "Please select a service.";
    }

    if (!formData.date) {
      newErrors.date =
        "Please select a date.";
    } else if (
      formData.date <
      getTodayDate()
    ) {
      newErrors.date =
        "Please select today or a future date.";
    }

    if (!formData.time) {
      newErrors.time =
        "Please select a preferred time.";
    } else if (
      isSelectedTimePast()
    ) {
      newErrors.time =
        "This time has already passed. Please select another time.";
    }

    if (
      !formData.fullName.trim()
    ) {
      newErrors.fullName =
        "Please enter your full name.";
    }

    if (
      !formData.email.trim()
    ) {
      newErrors.email =
        "Please enter your email address.";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email
      )
    ) {
      newErrors.email =
        "Please enter a valid email address.";
    }

    if (
      !formData.mobile.trim()
    ) {
      newErrors.mobile =
        "Please enter your mobile number.";
    } else if (
      !/^[0-9+\-\s()]{7,20}$/.test(
        formData.mobile
      )
    ) {
      newErrors.mobile =
        "Please enter a valid mobile number.";
    }

    return newErrors;
  };

  // ======================================================
  // LOAD RAZORPAY SCRIPT
  // ======================================================

  const loadRazorpayScript = () => {
    return new Promise(
      (resolve) => {
        if (
          window.Razorpay
        ) {
          resolve(true);
          return;
        }

        const existingScript =
          document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
          );

        if (existingScript) {
          existingScript.addEventListener(
            "load",
            () => resolve(true)
          );

          existingScript.addEventListener(
            "error",
            () => resolve(false)
          );

          return;
        }

        const script =
          document.createElement(
            "script"
          );

        script.src =
          "https://checkout.razorpay.com/v1/checkout.js";

        script.async = true;

        script.onload = () =>
          resolve(true);

        script.onerror = () =>
          resolve(false);

        document.body.appendChild(
          script
        );
      }
    );
  };

  // ======================================================
  // OPEN RAZORPAY CHECKOUT
  // ======================================================

  const openRazorpayCheckout = async ({
    bookingId,
    token,
    selectedService,
  }) => {
    try {
      // --------------------------------------------------
      // LOAD RAZORPAY
      // --------------------------------------------------

      const razorpayLoaded =
        await loadRazorpayScript();

      if (!razorpayLoaded) {
        throw new Error(
          "Unable to load Razorpay. Please check your internet connection and try again."
        );
      }

      // --------------------------------------------------
      // CREATE PAYMENT ORDER
      // --------------------------------------------------

      const orderResponse =
        await fetch(
          "http://localhost:5000/api/payments/create-order",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify({
              paymentType:
                "service",

              bookingId:
                bookingId,
            }),
          }
        );

      const orderData =
        await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(
          orderData.message ||
            "Unable to create payment order."
        );
      }

      if (
        !orderData.success ||
        !orderData.orderId
      ) {
        throw new Error(
          "Invalid payment order received from server."
        );
      }

      // --------------------------------------------------
      // RAZORPAY OPTIONS
      // --------------------------------------------------

      const options = {
        key: orderData.key,

        amount:
          orderData.amount,

        currency:
          orderData.currency ||
          "INR",

        name:
          "Freya Soul Star Galaxy",

        description:
          `Booking for ${selectedService.title}`,

        order_id:
          orderData.orderId,

        prefill: {
          name:
            formData.fullName.trim(),

          email:
            formData.email.trim(),

          contact:
            formData.mobile.trim(),
        },

        notes: {
          booking_id:
            String(bookingId),

          service_id:
            String(selectedService.id),
        },

        theme: {
          color: "#6b2fb3",
        },

        modal: {
          ondismiss: () => {
            setIsSubmitting(false);

            setServerError(
              "Payment was cancelled. Your booking has been created but payment is still pending."
            );
          },
        },

        handler:
          async function (
            response
          ) {
            try {
              setServerError("");

              setSuccessMessage(
                "Payment received. Verifying your payment..."
              );

              // --------------------------------------------------
              // VERIFY PAYMENT
              // --------------------------------------------------

              const verifyResponse =
                await fetch(
                  "http://localhost:5000/api/payments/verify",
                  {
                    method: "POST",

                    headers: {
                      "Content-Type":
                        "application/json",

                      Authorization: `Bearer ${token}`,
                    },

                    body: JSON.stringify(
                      {
                        razorpay_payment_id:
                          response.razorpay_payment_id,

                        razorpay_order_id:
                          response.razorpay_order_id,

                        razorpay_signature:
                          response.razorpay_signature,
                      }
                    ),
                  }
                );

              const verifyData =
                await verifyResponse.json();

              if (
                !verifyResponse.ok
              ) {
                throw new Error(
                  verifyData.message ||
                    "Payment verification failed."
                );
              }

              // --------------------------------------------------
              // PAYMENT NOT CAPTURED
              // --------------------------------------------------

              if (
                verifyData.paymentPending
              ) {
                setIsSubmitting(
                  false
                );

                setServerError(
                  "Your payment is still pending. Please check your dashboard later."
                );

                return;
              }

              // --------------------------------------------------
              // PAYMENT SUCCESS
              // --------------------------------------------------

              if (
                !verifyData.success
              ) {
                throw new Error(
                  verifyData.message ||
                    "Payment verification failed."
                );
              }

              setSuccessMessage(
                "✨ Payment successful! Your session booking has been submitted."
              );

              // --------------------------------------------------
              // REDIRECT
              // --------------------------------------------------

              setTimeout(() => {
                navigate(
                  "/user/dashboard",
                  {
                    replace: true,

                    state: {
                      bookingSuccess:
                        true,

                      paymentSuccess:
                        true,

                      bookingId:
                        bookingId,

                      message:
                        "Your payment was successful and your session request is awaiting confirmation.",
                    },
                  }
                );
              }, 1200);
            } catch (error) {
              console.error(
                "PAYMENT VERIFICATION ERROR:",
                error
              );

              setIsSubmitting(
                false
              );

              setSuccessMessage("");

              setServerError(
                error.message ||
                  "Payment verification failed. Please contact support if money was deducted."
              );
            }
          },
      };

      // --------------------------------------------------
      // OPEN RAZORPAY
      // --------------------------------------------------

      const paymentObject =
        new window.Razorpay(
          options
        );

      // --------------------------------------------------
      // PAYMENT FAILED EVENT
      // --------------------------------------------------

      paymentObject.on(
        "payment.failed",
        function (response) {
          console.error(
            "RAZORPAY PAYMENT FAILED:",
            response
          );

          setIsSubmitting(
            false
          );

          setSuccessMessage("");

          setServerError(
            response?.error
              ?.description ||
              "Payment failed. Your booking has been created but payment was not completed."
          );
        }
      );

      paymentObject.open();

    } catch (error) {
      console.error(
        "RAZORPAY ERROR:",
        error
      );

      setIsSubmitting(false);

      setSuccessMessage("");

      setServerError(
        error.message ||
          "Unable to start payment. Please try again."
      );
    }
  };

  // ======================================================
  // HANDLE SUBMIT
  // ======================================================

  const handleSubmit = async (
    e
  ) => {
    e.preventDefault();

    setSuccessMessage("");
    setServerError("");

    // --------------------------------------------------
    // VALIDATE
    // --------------------------------------------------

    const validationErrors =
      validateForm();

    if (
      Object.keys(
        validationErrors
      ).length > 0
    ) {
      setErrors(
        validationErrors
      );

      return;
    }

    // --------------------------------------------------
    // AUTH CHECK
    // --------------------------------------------------

    const token =
      getToken();

    if (
      !token ||
      !loggedInUser
    ) {
      setServerError(
        "Your login session has expired. Please login again."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1200);

      return;
    }

    // --------------------------------------------------
    // PREVENT PAST TIME
    // --------------------------------------------------

    if (
      isSelectedTimePast()
    ) {
      setErrors({
        time:
          "This time has already passed. Please select another time.",
      });

      return;
    }

    // --------------------------------------------------
    // FIND SELECTED SERVICE
    // --------------------------------------------------

    const selectedService =
      servicesData.find(
        (service) =>
          service.id ===
          formData.service
      );

    if (!selectedService) {
      setServerError(
        "Selected service could not be found. Please select the service again."
      );

      return;
    }

    /*
    |--------------------------------------------------------------------------
    | IMPORTANT
    |--------------------------------------------------------------------------
    |
    | Services such as:
    |
    | - Sensory Energetics Sound Bath
    | - Tiger Sensory Energetics
    | - Cosmic Reading
    |
    | currently do not have one fixed backend price.
    |
    | The payment controller therefore rejects automatic payment
    | for those services until online/in-person pricing is added.
    |
    */

    try {
      setIsSubmitting(true);

      // --------------------------------------------------
      // BOOKING DATA
      // --------------------------------------------------

      const bookingData = {
        fullName:
          formData.fullName.trim(),

        email:
          formData.email.trim(),

        mobile:
          formData.mobile.trim(),

        serviceId:
          selectedService.id,

        service:
          selectedService.title,

        bookingDate:
          formData.date,

        bookingTime:
          convertTimeToMySQL(
            formData.time
          ),

        message:
          formData.message.trim(),
      };

      // --------------------------------------------------
      // CREATE BOOKING
      // --------------------------------------------------

      const response =
        await fetch(
          "http://localhost:5000/api/bookings",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Authorization: `Bearer ${token}`,
            },

            body: JSON.stringify(
              bookingData
            ),
          }
        );

      const data =
        await response.json();

      // --------------------------------------------------
      // BACKEND ERROR
      // --------------------------------------------------

      if (!response.ok) {
        setServerError(
          data.message ||
            "Unable to create your booking. Please try again."
        );

        return;
      }

      // --------------------------------------------------
      // GET BOOKING ID
      // --------------------------------------------------

      const bookingId =
        data.bookingId ||
        data.id ||
        data.booking?.id;

      if (!bookingId) {
        console.error(
          "BOOKING RESPONSE:",
          data
        );

        setServerError(
          "Booking was created, but the booking ID was not returned by the server. Payment cannot be started."
        );

        return;
      }

      // --------------------------------------------------
      // START RAZORPAY PAYMENT
      // --------------------------------------------------

      setSuccessMessage(
        "✨ Booking created. Opening secure payment..."
      );

      await openRazorpayCheckout({
        bookingId,
        token,
        selectedService,
      });

    } catch (error) {
      console.error(
        "BOOKING ERROR:",
        error
      );

      setServerError(
        "Unable to connect to the server. Please make sure the backend is running."
      );

      setIsSubmitting(false);
    }
  };

  // ======================================================
  // RENDER
  // ======================================================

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
            <span>Home</span>
          </Link>

          <FaArrowRight className="booking-breadcrumb-arrow" />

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
          Choose your preferred healing
          session, select a convenient date
          and time, and take the next step
          toward your personal journey of
          healing and self-discovery.
        </p>
      </section>

      {/* ==========================================
          BOOKING FORM
      ========================================== */}

      <section className="booking-form-container">

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <div className="booking-success-message">
            {successMessage}
          </div>
        )}

        {/* SERVER ERROR */}

        {serverError && (
          <div className="booking-server-error">
            {serverError}
          </div>
        )}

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
                value={
                  formData.service
                }
                onChange={
                  handleChange
                }
                className={
                  errors.service
                    ? "input-error"
                    : ""
                }
              >

                <option value="">
                  Select a healing service
                </option>

                {servicesData.map(
                  (service) => (
                    <option
                      key={service.id}
                      value={
                        service.id
                      }
                    >
                      {
                        service.title
                      }
                    </option>
                  )
                )}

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
                  value={
                    formData.date
                  }
                  onChange={
                    handleChange
                  }
                  min={
                    getTodayDate()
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
                  value={
                    formData.time
                  }
                  onChange={
                    handleChange
                  }
                  className={
                    errors.time
                      ? "input-error"
                      : ""
                  }
                >

                  <option value="">
                    Select a time
                  </option>

                  {timeSlots.map(
                    (time) => (
                      <option
                        key={time}
                        value={time}
                        disabled={isTimeSlotPast(
                          time
                        )}
                      >
                        {time}

                        {isTimeSlotPast(
                          time
                        )
                          ? " - Passed"
                          : ""}
                      </option>
                    )
                  )}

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
              Please provide your
              contact information so
              we can confirm your
              session.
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
                value={
                  formData.fullName
                }
                onChange={
                  handleChange
                }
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
                  value={
                    formData.email
                  }
                  onChange={
                    handleChange
                  }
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
                  value={
                    formData.mobile
                  }
                  onChange={
                    handleChange
                  }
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
                value={
                  formData.message
                }
                onChange={
                  handleChange
                }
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
              disabled={
                isSubmitting
              }
            >

              {isSubmitting
                ? "Processing..."
                : "Book A Session"}

              {!isSubmitting && (
                <FaArrowRight />
              )}

            </button>

            <p>
              ✨ You will be redirected
              to secure Razorpay payment
              after your booking is created.
            </p>

          </div>

        </form>

      </section>

    </main>
  );
}

export default BookingSession;