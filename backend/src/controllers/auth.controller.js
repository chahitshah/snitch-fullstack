import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import PasswordResetModel from "../models/PasswordReset.model.js";
import { config } from "../config/config.js"
import redisClient from "../config/redis.config.js";
import {
    generateOTP,
    generateResetToken,
    hashOTP,
    hashResetToken,
    verifyOTP
} from "../services/otp.service.js";
import { sendEmail } from "../services/email.service.js";


async function sendTokenResponse(user, res, message) {
    const token = jwt.sign({
        id: user._id
    }, config.jwtSecret, { expiresIn: '7d' })

    res.cookie("token", token, { path: "/" })

    res.status(200).json({
        message,
        user: {
            id: user._id,
            fullname: user.fullname,
            email: user.email,
            contact: user.contact,
            role: user.role

        }
    })
}

export const registeruser = async (req, res) => {
    const { email, password, fullname, contact, isSeller } = req.body

    try {
        const isuserExist = await userModel.findOne({
            $or: [
                { email },
                { contact }
            ]
        })

        if (isuserExist) {
            return res.status(400).json({ message: "User already exists" })
        }

        const newUser = await userModel.create({
            email,
            password,
            fullname,
            contact,
            role: isSeller ? "seller" : "buyer"
        })

        await sendTokenResponse(newUser, res, "User Registerd Successfully ")

    }
    catch (error) {
        return res.status(500).json({ message: "Internal server error " })
    }
}

export const loginuser = async (req, res) => {

    const { email, contact, password } = req.body

    try {
        const isuserExist = await userModel.findOne({
            $or: [
                { email },
                { contact }
            ]
        }).select("+password")

        if (!isuserExist) {
            return res.status(400).json({ message: "Invalid Email or Password" })

        }

        const checkpassowrd = await isuserExist.comparePassword(password)

        if (!checkpassowrd) {
            return res.status(400).json({ message: "Invalid Email or Password" })
        }

        await sendTokenResponse(isuserExist, res, "Login Successfully")


    } catch (err) {
        return res.status(500).json({ message: "Internal server error " })
    }
}


export const logoutuser = async (req, res) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "No authentication token found"
        });
    }

    try {
        const decoded = jwt.verify(token, config.jwtSecret);

        const currentTimeInSeconds = Math.floor(Date.now() / 1000);
        const remainingTime = decoded.exp - currentTimeInSeconds;

        if (remainingTime > 0) {
            await redisClient.set(
                `blacklist:${token}`,
                "revoked",
                { EX: remainingTime }
            );
        }

        res.clearCookie("token", { path: "/" });

        return res.status(200).json({
            success: true,
            message: "Logged out successfully"
        });

    } catch (err) {
        console.error("Logout Error:", err);

        return res.status(500).json({
            success: false,
            message: "Internal server error during logout"
        });
    }
};


export const setPassword = async (req, res) => {
    try {
        const userId = req.user._id;
        const { password } = req.body;

        // 1. Find the existing user
        const user = await userModel.findById(userId).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // 2. Check whether password already exists
        if (user.password) {
            return res.status(400).json({
                success: false,
                message: "Password is already set. Please use change password."
            });
        }

        // 3. Set the new password
        user.password = password;

        // 4. Save the user
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password set successfully"
        });

    } catch (err) {
        console.error("Set password error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to set password"
        });
    }
};


// ==========================================
// 1. FORGOT PASSWORD
// ==========================================

export const forgotPassword = async (req, res) => {
    const { email } = req.body;

    const genericMessage =
        "If an account exists with this email, an OTP will be sent.";

    try {
        if (!email || typeof email !== "string") {
            return res.status(400).json({
                message: "Valid email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find registered user
        const user = await userModel.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        // Generate OTP
        const otp = generateOTP();

        // Hash OTP
        const otpHash = hashOTP(otp);

        // Set expiry to 5 minutes
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Create or update reset record
        const resetRecord = await PasswordResetModel.findOneAndUpdate(
            { email: normalizedEmail },
            {
                $set: {
                    otpHash,
                    expiresAt,
                    attempts: 0,
                    lastSentAt: new Date(),
                    verifiedAt: null,
                    resetTokenHash: null,
                    resetTokenExpiresAt: null
                }
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        // Send OTP email
        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Snitch - Password Reset OTP",
                text: `Your password reset OTP is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            // Invalidate the record if email delivery fails
            await PasswordResetModel.deleteOne({
                _id: resetRecord._id
            });

            throw emailError;
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (err) {
        console.error("Forgot password error:", err.message);

        return res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }
};


// ==========================================
// 2. VERIFY RESET OTP
// ==========================================

export const verifyResetOTP = async (req, res) => {
    const { email, otp } = req.body;

    try {
        if (
            !email ||
            typeof email !== "string" ||
            !otp ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                message: "Valid email and six-digit OTP are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find reset record
        const resetRecord = await PasswordResetModel.findOne({
            email: normalizedEmail
        });

        if (!resetRecord) {
            return res.status(400).json({
                message: "Invalid or expired OTP"
            });
        }

        // Check whether OTP was already verified
        if (resetRecord.verifiedAt) {
            return res.status(400).json({
                message: "OTP has already been used"
            });
        }

        // Check OTP expiry
        if (resetRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                message: "OTP has expired"
            });
        }

        // Check maximum attempts
        if (resetRecord.attempts >= 5) {
            return res.status(429).json({
                message: "Maximum OTP attempts reached"
            });
        }

        // Verify entered OTP
        const isOtpVerified = verifyOTP(
            otp,
            resetRecord.otpHash
        );

        if (!isOtpVerified) {
            // Increment attempts only if the limit hasn't been reached
            await PasswordResetModel.updateOne(
                {
                    _id: resetRecord._id,
                    attempts: { $lt: 5 },
                    verifiedAt: null,
                    expiresAt: { $gt: new Date() }
                },
                {
                    $inc: { attempts: 1 }
                }
            );

            return res.status(400).json({
                message: "Invalid OTP"
            });
        }

        // Generate original reset token
        const resetToken = generateResetToken();

        // Hash reset token for MongoDB storage
        const resetTokenHash = hashResetToken(resetToken);

        // Set reset token expiry to 10 minutes
        const resetTokenExpiresAt =
            new Date(Date.now() + 10 * 60 * 1000);

        // Atomically mark OTP as verified and save reset token hash
        const updateResult = await PasswordResetModel.updateOne(
            {
                _id: resetRecord._id,
                otpHash: resetRecord.otpHash,
                attempts: { $lt: 5 },
                verifiedAt: null,
                expiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    verifiedAt: new Date(),
                    resetTokenHash,
                    resetTokenExpiresAt
                }
            }
        );

        if (updateResult.modifiedCount !== 1) {
            return res.status(400).json({
                message: "OTP is invalid, expired, or already used"
            });
        }

        // Return original token to frontend
        // MongoDB stores only its hash
        return res.status(200).json({
            message: "OTP verified successfully",
            resetToken
        });

    } catch (err) {
        console.error("OTP verification error:", err.message);

        return res.status(500).json({
            message: "Something went wrong"
        });
    }
};


// ==========================================
// 3. RESEND RESET OTP
// ==========================================

export const resendResetOTP = async (req, res) => {
    const { email } = req.body;

    const genericMessage =
        "If an account exists with this email and has an active reset request, an OTP will be sent.";

    try {
        if (!email || typeof email !== "string") {
            return res.status(400).json({
                message: "Valid email is required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check registered user
        const user = await userModel.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        // Find existing reset record
        const resetRecord = await PasswordResetModel.findOne({
            email: normalizedEmail
        });

        if (!resetRecord) {
            return res.status(200).json({
                message: genericMessage
            });
        }

        // Check 60-second resend cooldown
        const cooldownTime = new Date(Date.now() - 60 * 1000);

        if (
            resetRecord.lastSentAt &&
            resetRecord.lastSentAt > cooldownTime
        ) {
            return res.status(429).json({
                message: "Please wait 60 seconds before requesting another OTP."
            });
        }

        // Generate new OTP
        const otp = generateOTP();

        // Hash new OTP
        const otpHash = hashOTP(otp);

        // Set new expiry
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Atomically enforce cooldown while updating the record
        const updateResult = await PasswordResetModel.updateOne(
            {
                _id: resetRecord._id,
                $or: [
                    { lastSentAt: { $exists: false } },
                    { lastSentAt: null },
                    { lastSentAt: { $lte: cooldownTime } }
                ]
            },
            {
                $set: {
                    otpHash,
                    expiresAt,
                    attempts: 0,
                    lastSentAt: new Date(),
                    verifiedAt: null,
                    resetTokenHash: null,
                    resetTokenExpiresAt: null
                }
            }
        );

        if (updateResult.modifiedCount !== 1) {
            return res.status(429).json({
                message: "Please wait before requesting another OTP."
            });
        }

        // Send new OTP
        try {
            await sendEmail({
                to: normalizedEmail,
                subject: "Snitch - Password Reset OTP",
                text: `Your new password reset OTP is ${otp}. It expires in 5 minutes.`
            });
        } catch (emailError) {
            await PasswordResetModel.deleteOne({
                _id: resetRecord._id
            });

            throw emailError;
        }

        return res.status(200).json({
            message: genericMessage
        });

    } catch (err) {
        console.error("Resend OTP error:", err.message);

        return res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }
};


// ==========================================
// 4. RESET PASSWORD
// ==========================================

export const resetPassword = async (req, res) => {
    const { resetToken, newPassword } = req.body;

    try {
        // Validate request
        if (
            !resetToken ||
            typeof resetToken !== "string" ||
            !newPassword ||
            typeof newPassword !== "string"
        ) {
            return res.status(400).json({
                message: "Reset token and new password are required"
            });
        }

        // Hash received reset token
        const resetTokenHash = hashResetToken(resetToken);

        // Atomically find and consume the valid reset record
        // This prevents the same token from being used twice
        const resetRecord = await PasswordResetModel.findOneAndDelete({
            resetTokenHash,
            verifiedAt: { $ne: null },
            resetTokenExpiresAt: { $gt: new Date() }
        });

        if (!resetRecord) {
            return res.status(400).json({
                message: "Invalid or expired reset token"
            });
        }

        // Find user
        const user = await userModel.findOne({
            email: resetRecord.email
        });

        if (!user) {
            return res.status(400).json({
                message: "Unable to reset password"
            });
        }

        // Update password
        // User model pre-save middleware should hash it
        user.password = newPassword;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully. Please log in again."
        });

    } catch (err) {
        console.error("Reset password error:", err.message);

        return res.status(500).json({
            message: "Something went wrong. Please try again later."
        });
    }
};


export const googleCallback = async (req, res) => {
    try {
        const { id, displayName, emails } = req.user
        const email = emails?.[0]?.value

        if (!email) {
            return res.redirect("http://localhost:5173/login?error=google_email_missing")
        }

        let isuserexist = await userModel.findOne({ email })

        if (!isuserexist) {
            isuserexist = await userModel.create({
                email,
                googleId: id,
                fullname: displayName
            })
        } else if (!isuserexist.googleId) {
            isuserexist.googleId = id
            await isuserexist.save()
        }

        const token = jwt.sign({
            id: isuserexist._id
        }, config.jwtSecret, { expiresIn: '7d' })

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.redirect("http://localhost:5173/welcome")
    } catch (error) {
        console.error("Google OAuth callback failed:", error)
        return res.redirect("http://localhost:5173/login?error=google_auth_failed")
    }
}
