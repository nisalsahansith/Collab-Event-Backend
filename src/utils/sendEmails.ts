import nodemailer from "nodemailer";

export const sendEmail = async (to: string, subject: string, otp: string) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER, // Gmail account
        pass: process.env.EMAIL_PASS, // App password
      },
    });

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; background-color: #f3f4f6; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
          <div style="background-color: #6366f1; color: white; padding: 20px; text-align: center;">
            <h1 style="margin: 0; font-size: 24px;">CollabEvent</h1>
          </div>
          <div style="padding: 30px; color: #111827;">
            <h2 style="font-size: 20px; margin-bottom: 10px;">Password Reset Request</h2>
            <p style="margin-bottom: 20px;">Use the OTP below to reset your password. Valid for 10 minutes.</p>
            <div style="text-align: center; margin-bottom: 20px;">
              <span style="font-size: 28px; font-weight: bold; color: #6366f1; letter-spacing: 4px;">${otp}</span>
            </div>
            <p style="font-size: 14px; color: #6b7280;">If you did not request this, ignore this email.</p>
            <div style="margin-top: 30px; text-align: center;">
              <a href="https://yourapp.com/login" style="background-color: #6366f1; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Login</a>
            </div>
          </div>
          <div style="background-color: #f9fafb; padding: 20px; text-align: center; font-size: 12px; color: #9ca3af;">
            © ${new Date().getFullYear()} CollabEvent. All rights reserved.
          </div>
        </div>
      </div>
    `;

    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      html: htmlContent, // send HTML instead of plain text
    });

    console.log("Email sent:", info.messageId);
    return info;
  } catch (error) {
    console.error("Failed to send email:", error);
    throw error;
  }
};
