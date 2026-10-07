import nodemailer from "nodemailer";

// Configure Nodemailer transporter with Gmail SMTP
export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true", // false for STARTTLS (587)
  auth: {
    user: process.env.SMTP_USER || "vaishnaviyadav25march@gmail.com",
    pass: process.env.SMTP_PASS || "",
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verify SMTP Connection
export async function verifySmtpConnection(): Promise<boolean> {
  try {
    await transporter.verify();
    console.log("✅ SMTP Server is ready to send emails.");
    return true;
  } catch (error) {
    console.error("❌ SMTP Verification Failed:", error instanceof Error ? error.message : error);
    return false;
  }
}

export interface ContactEmailPayload {
  name: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
}

export async function sendContactEmail(data: ContactEmailPayload) {
  const fromAddress = process.env.SMTP_FROM || `"Vaishi Handmade" <${process.env.SMTP_USER || "vaishnaviyadav25march@gmail.com"}>`;
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || process.env.SMTP_USER || "vaishnaviyadav25march@gmail.com";

  // 1. Email to Admin (Vaishnavi)
  const adminMailOptions = {
    from: fromAddress,
    to: adminEmail,
    replyTo: `"${data.name}" <${data.email}>`,
    subject: `🌸 New Customer Contact Inquiry from ${data.name}`,
    html: `
      <div style="font-family: 'Georgia', serif; padding: 30px; background-color: #FAF5ED; color: #132E27; border-radius: 20px; border: 1px solid #E8DFC8; max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; border-b: 2px solid #C59B4E; pb-15px; margin-bottom: 20px;">
          <h2 style="color: #132E27; margin-bottom: 5px;">🌸 New Message from Vaishi Website</h2>
          <p style="color: #C59B4E; font-size: 13px; font-weight: bold; text-transform: uppercase;">Handcrafted Contact Form</p>
        </div>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 140px; color: #132E27;">Customer Name:</td>
            <td style="padding: 8px 0; color: #132E27;">${data.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #132E27;">Email Address:</td>
            <td style="padding: 8px 0;"><a href="mailto:${data.email}" style="color: #C59B4E; text-decoration: none; font-weight: bold;">${data.email}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #132E27;">Phone Number:</td>
            <td style="padding: 8px 0; color: #132E27;">${data.phone}</td>
          </tr>
          ${data.subject ? `
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #132E27;">Subject:</td>
            <td style="padding: 8px 0; color: #132E27;">${data.subject}</td>
          </tr>
          ` : ''}
        </table>

        <div style="background-color: #ffffff; padding: 20px; border-radius: 14px; border: 1px solid #E8DFC8; margin-top: 15px;">
          <h4 style="margin: 0 0 10px 0; color: #C59B4E; font-size: 14px; text-transform: uppercase;">Message Content:</h4>
          <p style="font-size: 14px; color: #333333; margin: 0; line-height: 1.6; white-space: pre-wrap;">${data.message}</p>
        </div>

        <div style="margin-top: 25px; pt-15px; border-t: 1px solid #E8DFC8; text-align: center; font-size: 11px; color: #888888;">
          Sent automatically via Vaishi Handmade Website Contact Form
        </div>
      </div>
    `,
  };

  // 2. Auto-reply Confirmation Email to Customer
  const customerMailOptions = {
    from: fromAddress,
    to: data.email,
    subject: `Thank you for reaching out to Vaishi Handmade! 🌸`,
    html: `
      <div style="font-family: 'Georgia', serif; padding: 30px; background-color: #FAF5ED; color: #132E27; border-radius: 20px; border: 1px solid #E8DFC8; max-width: 600px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h2 style="color: #132E27; margin-bottom: 5px;">Hello ${data.name}! 🌸</h2>
          <p style="color: #C59B4E; font-size: 14px;">We received your message with love & warmth ✨</p>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #132E27;">
          Thank you so much for contacting <strong>Vaishi Handmade</strong>. We have received your inquiry and will respond to you very soon!
        </p>

        <div style="background-color: #ffffff; padding: 18px; border-radius: 14px; border: 1px solid #E8DFC8; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #C59B4E; font-size: 13px; text-transform: uppercase;">Summary of Your Message:</h4>
          <p style="font-size: 13px; margin: 4px 0;"><strong>Phone:</strong> ${data.phone}</p>
          <p style="font-size: 13px; margin: 4px 0;"><strong>Message:</strong> ${data.message}</p>
        </div>

        <p style="font-size: 14px; color: #132E27; margin-top: 25px;">
          With warmth & hugs,<br/>
          <strong style="color: #C59B4E;">Vaishnavi</strong><br/>
          <span style="font-size: 12px; opacity: 0.8;">Vaishi Handmade Artisanal Studio</span>
        </p>
      </div>
    `,
  };

  // Execute email sending
  const adminResult = await transporter.sendMail(adminMailOptions);
  let customerResult = null;
  try {
    customerResult = await transporter.sendMail(customerMailOptions);
  } catch (custErr) {
    console.warn("Could not send customer auto-reply:", custErr instanceof Error ? custErr.message : custErr);
  }

  return { adminResult, customerResult };
}
