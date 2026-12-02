
import nodemailer from "nodemailer";
import { config } from "../config/config.js";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        type: "OAuth2",
        user: config.SMTP_EMAIL,
        clientId: config.SMTP_CLIENT_ID,
        clientSecret: config.SMTP_CLIENT_SECRET,
        refreshToken: config.SMTP_REFRESH_TOKEN,
    },
});

// Verify SMTP configuration
export const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log("Email server is ready to send messages");
    } catch (error) {
        console.error("Email server connection failed:", error.message);
    }
};

// Send email
export const sendEmail = async ({ to, subject, text, html }) => {
    try {
        const info = await transporter.sendMail({
            from: `"Snitch" <${config.SMTP_EMAIL}>`,
            to,
            subject,
            text,
            html,
        });

        console.log("Email sent:", info.messageId);

        return info;
    } catch (error) {
        console.error("Email sending failed:", error.message);
        throw error;
    }
};
