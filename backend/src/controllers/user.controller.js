
import userModel from "../models/user.model.js";

export const getProfile = async (req, res) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            message: "Profile fetched successfully",
            user
        });

    } catch (err) {
        console.error("Get profile error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user._id;

        const { fullname, contact } = req.body;

        const updateData = {};

        if (fullname !== undefined) {
            updateData.fullname = fullname;
        }

        if (contact !== undefined) {
            updateData.contact = contact;
        }

        const updatedUser = await userModel.findByIdAndUpdate(
            userId,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "User profile updated successfully",
            user: updatedUser
        });

    } catch (err) {
        console.error("Update profile error:", err);

        return res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};
