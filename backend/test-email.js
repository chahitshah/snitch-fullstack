
import { sendEmail } from "./src/services/email.service.js";

const testEmail = async () => {
    try {
        const info = await sendEmail({
            to: "randomshah2004@gmail.com",
            subject: "Snitch Email Testing",
            text: "Hello! Your Gmail SMTP with Nodemailer is working successfully."
        });

        console.log("Email sent successfully!");
        console.log("Message ID:", info.messageId);

    } catch (error) {
        console.error("Email sending failed:", error.message);
    }
};

testEmail();
