
import { config } from "../config/config.js";
import crypto from "crypto";

// 1. Generate a secure 6-digit OTP
export const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};


// 2. Hash the generated OTP using HMAC-SHA256
export const hashOTP = (otp) => {
    return crypto
        .createHmac("sha256", config.OTP_SECRET)
        .update(otp)
        .digest("hex");
};


// 3. Compare two OTP hashes safely
export const verifyOTP = (enteredOTP, storedHash) => {
    const enteredHash = hashOTP(enteredOTP);

    const enteredBuffer = Buffer.from(enteredHash, "hex");
    const storedBuffer = Buffer.from(storedHash, "hex");

    if (enteredBuffer.length !== storedBuffer.length) {
        return false;
    }

    return crypto.timingSafeEqual(enteredBuffer, storedBuffer);
};


// 4. Generate a secure reset token
export const generateResetToken = () => {
    return crypto.randomBytes(32).toString("hex");
};


// 5. Hash the reset token using SHA-256
export const hashResetToken = (resetToken) => {
    return crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
};
