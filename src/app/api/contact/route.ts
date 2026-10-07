import { NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    // Validate inputs
    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: "Name is required" }, { status: 400 });
    }
    if (!email || !email.trim() || !email.includes("@")) {
      return NextResponse.json({ success: false, error: "Valid email address is required" }, { status: 400 });
    }
    if (!phone || !phone.trim()) {
      return NextResponse.json({ success: false, error: "Phone number is required" }, { status: 400 });
    }
    if (!message || !message.trim()) {
      return NextResponse.json({ success: false, error: "Message content is required" }, { status: 400 });
    }

    // Send email using Nodemailer & Gmail SMTP
    const result = await sendContactEmail({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject ? subject.trim() : undefined,
      message: message.trim(),
    });

    console.log("✅ Contact Email sent successfully via Gmail SMTP:", result.adminResult.messageId);

    return NextResponse.json(
      {
        success: true,
        message: "Your message has been sent successfully! We will get back to you soon.",
        messageId: result.adminResult.messageId,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("❌ Error sending contact email via SMTP:", error instanceof Error ? error.message : error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to send email via SMTP. Please try again or connect via WhatsApp.",
      },
      { status: 500 }
    );
  }
}
