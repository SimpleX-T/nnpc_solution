import nodemailer from "nodemailer";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Check if email is configured
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.log("📧 Email not configured. Would send to:", to);
    console.log("Subject:", subject);
    console.log("---");
    return { success: true, mock: true };
  }

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || "NNPC Eighteen <noreply@nnpceighteen.com>",
      to,
      subject,
      html,
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
  }
}

// Email templates
export function getWelcomeEmailTemplate(
  fullName: string,
  email: string,
  tempPassword: string,
) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to NNPC Eighteen Portal</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc;">
      <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
        <div style="background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%); border-radius: 16px 16px 0 0; padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; font-weight: 600;">Welcome to NNPC Eighteen</h1>
          <p style="color: #94a3b8; margin-top: 8px; font-size: 16px;">Enterprise Portal</p>
        </div>

        <div style="background: white; border-radius: 0 0 16px 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <p style="color: #334155; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
            Hello <strong>${fullName}</strong>,
          </p>

          <p style="color: #334155; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
            Your account has been created on the NNPC Eighteen Enterprise Portal. Please use the credentials below to log in:
          </p>

          <div style="background: #f1f5f9; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
            <p style="margin: 0 0 12px 0; color: #64748b; font-size: 14px;">Email</p>
            <p style="margin: 0 0 20px 0; color: #0f172a; font-size: 18px; font-weight: 600;">${email}</p>

            <p style="margin: 0 0 12px 0; color: #64748b; font-size: 14px;">Temporary Password</p>
            <p style="margin: 0; color: #0f172a; font-size: 18px; font-weight: 600; font-family: monospace; background: white; padding: 12px; border-radius: 8px; border: 1px dashed #cbd5e1;">${tempPassword}</p>
          </div>

          <div style="background: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px;">
            <p style="margin: 0; color: #92400e; font-size: 14px;">
              <strong>Important:</strong> You will be required to change your password upon first login.
            </p>
          </div>

          <a href="${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/login"
             style="display: inline-block; background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-weight: 600; font-size: 16px;">
            Login to Portal
          </a>

          <p style="color: #94a3b8; font-size: 14px; margin-top: 32px; padding-top: 24px; border-top: 1px solid #e2e8f0;">
            If you did not expect this email, please contact your administrator.
          </p>
        </div>

        <p style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 24px;">
          © ${new Date().getFullYear()} NNPC Eighteen Operating Limited. All rights reserved.
        </p>
      </div>
    </body>
    </html>
  `;
}

export async function sendWelcomeEmail(
  fullName: string,
  email: string,
  tempPassword: string,
) {
  return sendEmail({
    to: email,
    subject: "Welcome to NNPC Eighteen Portal - Your Account Credentials",
    html: getWelcomeEmailTemplate(fullName, email, tempPassword),
  });
}
