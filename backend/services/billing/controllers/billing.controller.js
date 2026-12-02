import "dotenv/config";
import Razorpay from "razorpay";
import crypto from "crypto";
import Transaction from "../models/transaction.model.js";

let razorpayInstance = null;

function getRazorpay() {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    return null;
  }
  if (!razorpayInstance) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpayInstance;
}

const PLANS = {
  starter: {
    name: "Starter",
    price: 199,
    credits: 500,
  },
  pro: {
    name: "Pro",
    price: 499,
    credits: 1000,
  },
};

// ==========================================
// CREATE ORDER
// ==========================================

export const createOrder = async (req, res) => {
  try {
    const { plan } = req.body;

    if (!plan || !PLANS[plan]) {
      return res.status(400).json({
        message: "Invalid plan",
      });
    }

    // Gateway protect middleware se userId aayega
    const userId = req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        message: "User authentication required",
      });
    }

    const selectedPlan = PLANS[plan];

    const options = {
      amount: selectedPlan.price * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        message: "Razorpay is not configured on the billing service",
      });
    }

    // Create Razorpay order
    const order = await razorpay.orders.create(options);

    // Save transaction in MongoDB
    const transaction = await Transaction.create({
      userId,
      plan,
      credits: selectedPlan.credits,
      amount: selectedPlan.price,
      razorpayOrderId: order.id,
      status: "created",
    });

    return res.status(200).json({
      message: "Order created successfully",
      order,
      plan: selectedPlan,
      transactionId: transaction._id,
    });
  } catch (error) {
    console.error("❌ Create Order Error:", error);

    return res.status(500).json({
      message: "Failed to create order",
    });
  }
};













;













// ==========================================
// VERIFY PAYMENT
// ==========================================

export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: "Missing payment details",
      });
    }

    const body =
      razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        message: "Invalid payment signature",
      });
    }

    await Transaction.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: "paid",
      }
    );

    return res.status(200).json({
      message: "Payment verified successfully",
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
    });
  } catch (error) {
    console.error("❌ Payment Verification Error:", error);

    return res.status(500).json({
      message: "Payment verification failed",
    });
  }
};