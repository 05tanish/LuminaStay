import Razorpay from "razorpay";
import { logger } from "../utils/logger.js";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

let razorpayInstance = null;

if (keyId && keySecret) {
  razorpayInstance = new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
} else {
  logger.warn("Razorpay credentials not configured; online payment routes will fail until RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set.");
}

export const razorpay = razorpayInstance || {
  orders: {
    create: async () => {
      throw new Error("Razorpay is not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
    }
  }
};