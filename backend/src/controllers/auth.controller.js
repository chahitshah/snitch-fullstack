import jwt from "jsonwebtoken";
import userModel from "../models/user.model.js";
import { config } from "../config/config.js"
import redisClient from "../config/redis.config.js";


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