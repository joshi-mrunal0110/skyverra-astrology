const crypto = require("crypto");
const Razorpay = require("razorpay");
const pool = require("../config/db");

/*
|--------------------------------------------------------------------------
| RAZORPAY CONFIGURATION
|--------------------------------------------------------------------------
*/

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

/*
|--------------------------------------------------------------------------
| SERVICE PRICES
|--------------------------------------------------------------------------
|
| IMPORTANT:
| Never trust the price sent from the frontend.
|
| The frontend sends serviceId.
| The backend decides the actual amount.
|
| These prices should match servicesData.js.
|
*/

const SERVICE_PRICES = {
  "energy-sound-healing": 7000,

  "sensory-energetics-kse": 15000,

  "two-person-energy-sound": 21000,

  "group-energy-sound-meditation": 12000,

  "sound-healing-tuning-fork": 7000,

  /*
   * This service has different online/in-person prices.
   * Do not allow automatic payment until the booking
   * contains the selected mode.
   */
  "sensory-energetics-sound-bath": null,

  /*
   * Contact Us service.
   * Payment should not be created automatically.
   */
  "tiger-sensory-energetics": null,

  "energy-reading": 7000,

  "crystal-consultation": 1100,

  /*
   * Cosmic Reading has different online/in-person prices.
   * Keep null until booking mode is stored.
   */
  "cosmic-reading": null,
};


/*
|--------------------------------------------------------------------------
| HELPER: GET USER ID
|--------------------------------------------------------------------------
*/

const getUserId = (req) => {
  return req.user?.id || null;
};


/*
|--------------------------------------------------------------------------
| HELPER: CHECK RAZORPAY CONFIGURATION
|--------------------------------------------------------------------------
*/

const isRazorpayConfigured = () => {
  return (
    process.env.RAZORPAY_KEY_ID &&
    process.env.RAZORPAY_KEY_SECRET
  );
};


/*
|--------------------------------------------------------------------------
| CREATE PAYMENT ORDER
|--------------------------------------------------------------------------
|
| Supports:
|
| 1. Service booking payment
| 2. Course payment
|
|--------------------------------------------------------------------------
*/

const createPaymentOrder = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication token required.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK RAZORPAY CONFIGURATION
    |--------------------------------------------------------------------------
    */

    if (!isRazorpayConfigured()) {
      console.error(
        "Razorpay credentials are missing from backend .env"
      );

      return res.status(500).json({
        success: false,
        message:
          "Payment gateway is not configured on the server.",
      });
    }

    const {
      paymentType,
      bookingId,
      enrollmentId,
    } = req.body;

    /*
    |--------------------------------------------------------------------------
    | VALIDATE PAYMENT TYPE
    |--------------------------------------------------------------------------
    */

    if (!paymentType) {
      return res.status(400).json({
        success: false,
        message: "Payment type is required.",
      });
    }


    /*
    |--------------------------------------------------------------------------
    | SERVICE PAYMENT
    |--------------------------------------------------------------------------
    */

    if (paymentType === "service") {
      if (!bookingId) {
        return res.status(400).json({
          success: false,
          message: "Booking ID is required.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | GET BOOKING
      |--------------------------------------------------------------------------
      */

      const [bookings] = await pool.query(
        `
        SELECT
          id,
          user_id,
          service_id,
          service,
          booking_date,
          booking_time
        FROM bookings
        WHERE id = ?
          AND user_id = ?
        LIMIT 1
        `,
        [bookingId, userId]
      );

      if (bookings.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Booking not found.",
        });
      }

      const booking = bookings[0];

      /*
      |--------------------------------------------------------------------------
      | GET SERVICE PRICE
      |--------------------------------------------------------------------------
      */

      const serviceId =
        booking.service_id || null;

      if (!serviceId) {
        return res.status(400).json({
          success: false,
          message:
            "Service information is missing from this booking.",
        });
      }

      const servicePrice =
        SERVICE_PRICES[serviceId];

      /*
      |--------------------------------------------------------------------------
      | VARIABLE / CONTACT SERVICES
      |--------------------------------------------------------------------------
      */

      if (
        servicePrice === null ||
        servicePrice === undefined
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Online payment is not available for this service yet because its final price has not been determined.",
        });
      }

      const amount = Number(servicePrice);

      if (!Number.isFinite(amount) || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid service price.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | CHECK EXISTING PAYMENT
      |--------------------------------------------------------------------------
      */

      const [existingPayments] = await pool.query(
        `
        SELECT
          id,
          status,
          razorpay_order_id
        FROM payments
        WHERE booking_id = ?
          AND user_id = ?
          AND payment_type = 'service'
        ORDER BY id DESC
        LIMIT 1
        `,
        [bookingId, userId]
      );

      /*
      |--------------------------------------------------------------------------
      | ALREADY PAID
      |--------------------------------------------------------------------------
      */

      if (
        existingPayments.length > 0 &&
        existingPayments[0].status === "paid"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This booking has already been paid.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | CREATE RAZORPAY ORDER
      |--------------------------------------------------------------------------
      */

      const order = await razorpay.orders.create({
        amount: Math.round(amount * 100),
        currency: "INR",

        receipt:
          `service_${bookingId}_${Date.now()}`,

        notes: {
          payment_type: "service",
          booking_id: String(bookingId),
          user_id: String(userId),
          service_id: String(serviceId),
        },
      });

      /*
      |--------------------------------------------------------------------------
      | SAVE PAYMENT RECORD
      |--------------------------------------------------------------------------
      */

      const [paymentResult] = await pool.query(
        `
        INSERT INTO payments
        (
          user_id,
          payment_type,
          booking_id,
          enrollment_id,
          amount,
          currency,
          razorpay_order_id,
          status
        )
        VALUES
        (
          ?,
          'service',
          ?,
          NULL,
          ?,
          'INR',
          ?,
          'created'
        )
        `,
        [
          userId,
          bookingId,
          amount,
          order.id,
        ]
      );

      /*
      |--------------------------------------------------------------------------
      | RESPONSE
      |--------------------------------------------------------------------------
      */

      return res.status(201).json({
        success: true,

        message:
          "Razorpay service payment order created successfully.",

        paymentId:
          paymentResult.insertId,

        key:
          process.env.RAZORPAY_KEY_ID,

        amount:
          order.amount,

        currency:
          order.currency,

        orderId:
          order.id,

        order,
      });
    }


    /*
    |--------------------------------------------------------------------------
    | COURSE PAYMENT
    |--------------------------------------------------------------------------
    */

    if (paymentType === "course") {
      if (!enrollmentId) {
        return res.status(400).json({
          success: false,
          message:
            "Enrollment ID is required.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | GET ENROLLMENT
      |--------------------------------------------------------------------------
      */

      const [enrollments] = await pool.query(
        `
        SELECT
          id,
          user_id,
          course_id,
          course_title,
          course_price,
          status
        FROM course_enrollments
        WHERE id = ?
          AND user_id = ?
        LIMIT 1
        `,
        [enrollmentId, userId]
      );

      if (enrollments.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Course enrollment not found.",
        });
      }

      const enrollment =
        enrollments[0];

      /*
      |--------------------------------------------------------------------------
      | COURSE MUST BE APPROVED
      |--------------------------------------------------------------------------
      */

      if (enrollment.status !== "approved") {
        return res.status(403).json({
          success: false,
          message:
            "Your course enrollment must be approved before payment.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | COURSE PRICE
      |--------------------------------------------------------------------------
      */

      const amount =
        Number(enrollment.course_price);

      if (
        !Number.isFinite(amount) ||
        amount <= 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid course price.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | CHECK PREVIOUS PAYMENTS
      |--------------------------------------------------------------------------
      */

      const [existingPayments] =
        await pool.query(
          `
          SELECT
            id,
            status,
            razorpay_order_id
          FROM payments
          WHERE enrollment_id = ?
            AND user_id = ?
            AND payment_type = 'course'
          ORDER BY id DESC
          LIMIT 1
          `,
          [enrollmentId, userId]
        );

      /*
      |--------------------------------------------------------------------------
      | ALREADY PAID
      |--------------------------------------------------------------------------
      */

      if (
        existingPayments.length > 0 &&
        existingPayments[0].status === "paid"
      ) {
        return res.status(409).json({
          success: false,
          message:
            "This course has already been paid for.",
        });
      }

      /*
      |--------------------------------------------------------------------------
      | CREATE RAZORPAY ORDER
      |--------------------------------------------------------------------------
      */

      const order =
        await razorpay.orders.create({
          amount:
            Math.round(amount * 100),

          currency: "INR",

          receipt:
            `course_${enrollmentId}_${Date.now()}`,

          notes: {
            payment_type: "course",
            enrollment_id:
              String(enrollmentId),
            course_id:
              String(enrollment.course_id),
            user_id:
              String(userId),
          },
        });

      /*
      |--------------------------------------------------------------------------
      | SAVE PAYMENT RECORD
      |--------------------------------------------------------------------------
      */

      const [paymentResult] =
        await pool.query(
          `
          INSERT INTO payments
          (
            user_id,
            payment_type,
            booking_id,
            enrollment_id,
            amount,
            currency,
            razorpay_order_id,
            status
          )
          VALUES
          (
            ?,
            'course',
            NULL,
            ?,
            ?,
            'INR',
            ?,
            'created'
          )
          `,
          [
            userId,
            enrollmentId,
            amount,
            order.id,
          ]
        );

      /*
      |--------------------------------------------------------------------------
      | RESPONSE
      |--------------------------------------------------------------------------
      */

      return res.status(201).json({
        success: true,

        message:
          "Razorpay course payment order created successfully.",

        paymentId:
          paymentResult.insertId,

        key:
          process.env.RAZORPAY_KEY_ID,

        amount:
          order.amount,

        currency:
          order.currency,

        orderId:
          order.id,

        order,
      });
    }


    /*
    |--------------------------------------------------------------------------
    | INVALID PAYMENT TYPE
    |--------------------------------------------------------------------------
    */

    return res.status(400).json({
      success: false,
      message:
        "Invalid payment type. Use 'service' or 'course'.",
    });

  } catch (error) {
    console.error(
      "Create payment order error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to create payment order.",
    });
  }
};


/*
|--------------------------------------------------------------------------
| VERIFY PAYMENT
|--------------------------------------------------------------------------
|
| Razorpay returns:
|
| razorpay_payment_id
| razorpay_order_id
| razorpay_signature
|
| We:
|
| 1. Find our local payment
| 2. Verify signature
| 3. Fetch payment from Razorpay
| 4. Check order ID
| 5. Check amount/currency
| 6. Check captured status
| 7. Mark local payment as paid
|
|--------------------------------------------------------------------------
*/

const verifyPayment = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message:
          "Authentication token required.",
      });
    }

    if (!isRazorpayConfigured()) {
      return res.status(500).json({
        success: false,
        message:
          "Payment gateway is not configured on the server.",
      });
    }

    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = req.body;

    /*
    |--------------------------------------------------------------------------
    | VALIDATE REQUEST
    |--------------------------------------------------------------------------
    */

    if (
      !razorpay_payment_id ||
      !razorpay_order_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Incomplete Razorpay payment information.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | FIND LOCAL PAYMENT
    |--------------------------------------------------------------------------
    */

    const [payments] =
      await pool.query(
        `
        SELECT *
        FROM payments
        WHERE razorpay_order_id = ?
          AND user_id = ?
        LIMIT 1
        `,
        [
          razorpay_order_id,
          userId,
        ]
      );

    if (payments.length === 0) {
      return res.status(404).json({
        success: false,
        message:
          "Payment order not found.",
      });
    }

    const paymentRecord =
      payments[0];

    /*
    |--------------------------------------------------------------------------
    | IDEMPOTENCY
    |--------------------------------------------------------------------------
    |
    | If this payment has already been marked paid,
    | don't process it again.
    |
    */

    if (
      paymentRecord.status === "paid"
    ) {
      return res.status(200).json({
        success: true,
        message:
          "Payment has already been verified.",

        paymentType:
          paymentRecord.payment_type,

        bookingId:
          paymentRecord.booking_id,

        enrollmentId:
          paymentRecord.enrollment_id,

        paymentId:
          paymentRecord.id,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | GENERATE EXPECTED SIGNATURE
    |--------------------------------------------------------------------------
    */

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(
          `${razorpay_order_id}|${razorpay_payment_id}`
        )
        .digest("hex");

    /*
    |--------------------------------------------------------------------------
    | SAFE SIGNATURE COMPARISON
    |--------------------------------------------------------------------------
    */

    const expectedBuffer =
      Buffer.from(
        generatedSignature,
        "utf8"
      );

    const receivedBuffer =
      Buffer.from(
        razorpay_signature,
        "utf8"
      );

    if (
      expectedBuffer.length !==
        receivedBuffer.length ||
      !crypto.timingSafeEqual(
        expectedBuffer,
        receivedBuffer
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment signature verification failed.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | FETCH PAYMENT FROM RAZORPAY
    |--------------------------------------------------------------------------
    */

    const razorpayPayment =
      await razorpay.payments.fetch(
        razorpay_payment_id
      );

    /*
    |--------------------------------------------------------------------------
    | CHECK ORDER ID
    |--------------------------------------------------------------------------
    */

    if (
      razorpayPayment.order_id !==
      paymentRecord.razorpay_order_id
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment order mismatch.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK AMOUNT
    |--------------------------------------------------------------------------
    */

    const localAmountPaise =
      Math.round(
        Number(paymentRecord.amount) * 100
      );

    if (
      Number(razorpayPayment.amount) !==
      localAmountPaise
    ) {
      console.error(
        "Payment amount mismatch:",
        {
          expected:
            localAmountPaise,
          received:
            razorpayPayment.amount,
        }
      );

      return res.status(400).json({
        success: false,
        message:
          "Payment amount mismatch.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK CURRENCY
    |--------------------------------------------------------------------------
    */

    if (
      razorpayPayment.currency !==
      paymentRecord.currency
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment currency mismatch.",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK PAYMENT STATUS
    |--------------------------------------------------------------------------
    */

    if (
      razorpayPayment.status !==
      "captured"
    ) {
      /*
      |--------------------------------------------------------------------------
      | STORE PAYMENT DETAILS BUT KEEP PENDING
      |--------------------------------------------------------------------------
      */

      await pool.query(
        `
        UPDATE payments
        SET
          razorpay_payment_id = ?,
          razorpay_signature = ?,
          status = 'pending'
        WHERE id = ?
        `,
        [
          razorpay_payment_id,
          razorpay_signature,
          paymentRecord.id,
        ]
      );

      return res.status(200).json({
        success: false,

        paymentPending: true,

        message:
          "Payment has not been captured yet.",

        paymentType:
          paymentRecord.payment_type,

        bookingId:
          paymentRecord.booking_id,

        enrollmentId:
          paymentRecord.enrollment_id,

        paymentId:
          paymentRecord.id,
      });
    }

    /*
    |--------------------------------------------------------------------------
    | MARK PAYMENT AS PAID
    |--------------------------------------------------------------------------
    */

    await pool.query(
      `
      UPDATE payments
      SET
        razorpay_payment_id = ?,
        razorpay_signature = ?,
        status = 'paid'
      WHERE id = ?
      `,
      [
        razorpay_payment_id,
        razorpay_signature,
        paymentRecord.id,
      ]
    );

    /*
    |--------------------------------------------------------------------------
    | SUCCESS RESPONSE
    |--------------------------------------------------------------------------
    */

    return res.status(200).json({
      success: true,

      message:
        "Payment verified successfully.",

      paymentType:
        paymentRecord.payment_type,

      bookingId:
        paymentRecord.booking_id,

      enrollmentId:
        paymentRecord.enrollment_id,

      paymentId:
        paymentRecord.id,
    });

  } catch (error) {
    console.error(
      "Verify payment error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Unable to verify payment.",
    });
  }
};


/*
|--------------------------------------------------------------------------
| EXPORT CONTROLLERS
|--------------------------------------------------------------------------
*/

module.exports = {
  createPaymentOrder,
  verifyPayment,
};