
import { useState } from "react";

import {
    forgotPasswordAPI,
    verifyResetOTPAPI,
    resendResetOTPAPI,
    resetPasswordAPI
} from "../services/auth.api";

export const usePasswordReset = () => {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [resetToken, setResetToken] = useState(null);

    // Step 1: Request OTP
    async function handleForgotPassword({ email }) {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            const data = await forgotPasswordAPI({ email });

            setSuccess(data.message);
            return data;

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to send OTP"
            );
            throw err;

        } finally {
            setLoading(false);
        }
    }

    // Step 2: Verify OTP
    async function handleVerifyResetOTP({ email, otp }) {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            const data = await verifyResetOTPAPI({ email, otp });

            setResetToken(data.resetToken);
            setSuccess(data.message);

            return data;

        } catch (err) {
            setError(
                err.response?.data?.message || "OTP verification failed"
            );
            throw err;

        } finally {
            setLoading(false);
        }
    }

    // Step 3: Resend OTP
    async function handleResendResetOTP({ email }) {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            const data = await resendResetOTPAPI({ email });

            setSuccess(data.message);
            return data;

        } catch (err) {
            setError(
                err.response?.data?.message || "Failed to resend OTP"
            );
            throw err;

        } finally {
            setLoading(false);
        }
    }

    // Step 4: Reset Password
    async function handleResetPassword({ newPassword }) {
        try {
            setLoading(true);
            setError(null);
            setSuccess(null);

            if (!resetToken) {
                throw new Error("Please verify your OTP first");
            }

            const data = await resetPasswordAPI({
                resetToken,
                newPassword
            });

            setSuccess(data.message);
            setResetToken(null);

            return data;

        } catch (err) {
            setError(
                err.response?.data?.message || err.message || "Password reset failed"
            );
            throw err;

        } finally {
            setLoading(false);
        }
    }

    return {
        loading,
        error,
        success,
        resetToken,
        handleForgotPassword,
        handleVerifyResetOTP,
        handleResendResetOTP,
        handleResetPassword
    };
};
