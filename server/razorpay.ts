import Razorpay from "razorpay";
import crypto from "crypto";

// ✅ Load .env locally (Bolt AI loads automatically)
if (process.env.NODE_ENV !== "production") {
  try {
    const dotenv = await import("dotenv");
    dotenv.config();
  } catch {
    console.warn("dotenv not loaded (not needed in Bolt AI).");
  }
}

// ✅ Initialize Razorpay instance if keys are present
let razorpay: Razorpay | null = null;

if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
  razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  console.log(
    `✅ Razorpay initialized in ${
      process.env.RAZORPAY_KEY_ID.startsWith("rzp_live_") ? "LIVE" : "TEST"
    } mode`
  );
} else {
  console.warn(
    "⚠️ Razorpay credentials not found. Payments will be disabled (showcase mode)."
  );
}

// ✅ Configuration
export const razorpayConfig = {
  currency: "INR",
  receipt_prefix: "receipt_order_",
  webhook_secret: process.env.RAZORPAY_WEBHOOK_SECRET || "showcase_mode",
};

// ✅ Create Razorpay order
export async function createRazorpayOrder(
  amount: number,
  receipt: string,
  notes?: any
) {
  if (!razorpay) {
    return { success: false, error: "Payment is disabled (showcase mode)" };
  }

  try {
    const options = {
      amount: Math.round(amount * 100), // convert to paise
      currency: razorpayConfig.currency,
      receipt: `${razorpayConfig.receipt_prefix}${receipt}`,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);
    return { success: true, order };
  } catch (error) {
    console.error("❌ Error creating Razorpay order:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create order",
    };
  }
}

// ✅ Verify payment signature
export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean {
  try {
    const body = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac("sha256", razorpayConfig.webhook_secret)
      .update(body)
      .digest("hex");

    return expectedSignature === razorpaySignature;
  } catch (error) {
    console.error("❌ Error verifying signature:", error);
    return false;
  }
}

// ✅ Verify webhook signature
export function verifyWebhookSignature(body: string, signature: string): boolean {
  try {
    const expectedSignature = crypto
      .createHmac("sha256", razorpayConfig.webhook_secret)
      .update(body)
      .digest("hex");

    return expectedSignature === signature;
  } catch (error) {
    console.error("❌ Error verifying webhook signature:", error);
    return false;
  }
}

// ✅ Fetch payment details
export async function fetchPaymentDetails(paymentId: string) {
  if (!razorpay) {
    return { success: false, error: "Payment is disabled (showcase mode)" };
  }

  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return { success: true, payment };
  } catch (error) {
    console.error("❌ Error fetching payment details:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to fetch payment",
    };
  }
}

// ✅ Generate UPI QR code data (fixed)
export function generateUpiQrData(
  upiId: string,
  amount: number,
  note: string
): string {
  return `upi://pay?pa=${upiId}&pn=Merchant&am=${amount}&cu=INR&tn=${encodeURIComponent(
    note
  )}`;
}

// ✅ Example usage (you can remove this in production)
const qrString = generateUpiQrData("kadamprajwal358-1@okaxis", 500, "Test Payment");
console.log("Generated UPI QR String:", qrString);

// ✅ Types
export type PaymentMethod =
  | "upi"
  | "card"
  | "netbanking"
  | "wallet"
  | "qr"
  | "cod";
export type PaymentStatus =
  | "created"
  | "authorized"
  | "captured"
  | "failed"
  | "cancelled"
  | "pending";
