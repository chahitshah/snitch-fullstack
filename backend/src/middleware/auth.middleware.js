
import jwt from "jsonwebtoken";
import { config } from "../config/config.js";
import userModel from "../models/user.model.js";
import redisClient from "../config/redis.config.js";

export const verifyUser = async (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    try {
        const decoded = jwt.verify(token, config.jwtSecret);

        const isBlacklisted = await redisClient.get(`blacklist:${token}`);

        if (isBlacklisted) {
            return res.status(401).json({
                message: "Unauthorized: Token has been revoked"
            });
        }

        const user = await userModel.findById(decoded.id).select("-password");

        if (!user) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }

        req.user = user;

        return next();

    } catch (err) {
        console.error("Authentication error:", err);

        return res.status(401).json({
            message: "Unauthorized"
        });
    }
};
