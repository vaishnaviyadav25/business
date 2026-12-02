import React from "react";
import type { Metadata } from "next";
import Footerpage from "@/components/Footerpage";

export const metadata: Metadata = {
  title: "Privacy Policy – Vaishi Handmade Creations",

  description:
    "Read Vaishi Handmade Creations’ Privacy Policy to understand how we collect, use, and protect your personal information for a safe shopping experience.",

  keywords: [
    "Vaishi privacy policy",
    "Vaishi Handmade Creations privacy",
    "data protection",
    "user privacy",
    "secure shopping policy",
  ],

  alternates: {
    canonical: "https://vaishi.vercel.app/privacy-policy",
  },

  openGraph: {
    title: "Privacy Policy – Vaishi Handmade Creations",
    description:
      "Learn how Vaishi Handmade Creations protects your personal data and privacy.",
    images: ["/uploads/logo.png"],
  },

  twitter: {
    card: "summary",
    title: "Privacy Policy – Vaishi Handmade Creations",
    description:
      "Understand how Vaishi Handmade Creations safeguards your personal information.",
    images: ["/uploads/logo.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicy() {
  return (
    <>
      <div className="min-h-screen bg-[#FAF5ED] py-12 px-6 flex justify-center">
        <div className="max-w-3xl bg-white shadow-xl rounded-3xl p-8 sm:p-10 border border-[#E8DFC8]">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#132E27] mb-6 text-center">
            Privacy Policy
          </h1>

          <p className="text-[#132E27]/80 mb-6 leading-relaxed">
            At <span className="font-semibold text-[#C59B4E]">Vaishi Handmade Creations</span>, we
            value your privacy and are committed to protecting your personal
            data. This Privacy Policy explains how we collect, use, and
            safeguard your information when you visit our website or make a
            purchase.
          </p>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            1. Information We Collect
          </h2>
          <ul className="list-disc pl-6 text-[#132E27]/80 space-y-1.5 leading-relaxed">
            <li>
              Name, email address, phone number, and delivery address (for order
              processing).
            </li>
            <li>Messages or special instructions you submit during checkout.</li>
            <li>
              Non-personal data like device type, browser, and general location
              (for analytics).
            </li>
          </ul>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            2. How We Use Your Information
          </h2>
          <ul className="list-disc pl-6 text-[#132E27]/80 space-y-1.5 leading-relaxed">
            <li>To process and deliver your orders.</li>
            <li>To communicate with you regarding your purchases or inquiries.</li>
            <li>To improve our website and customer experience.</li>
          </ul>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            3. Data Protection
          </h2>
          <p className="text-[#132E27]/80 mb-4 leading-relaxed">
            We do not share, sell, or trade your personal information with third
            parties. All data is handled securely, and only authorized personnel
            can access it to fulfill your orders or provide customer support.
          </p>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            4. Payments
          </h2>
          <p className="text-[#132E27]/80 mb-4 leading-relaxed">
            We use secure payment platforms or form submissions. Your payment
            details are not stored on our servers.
          </p>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            5. Your Consent
          </h2>
          <p className="text-[#132E27]/80 mb-4 leading-relaxed">
            By using our website, you consent to the collection and use of your
            information in accordance with this Privacy Policy.
          </p>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            6. Updates to This Policy
          </h2>
          <p className="text-[#132E27]/80 mb-4 leading-relaxed">
            We may update this Privacy Policy from time to time. Any changes
            will be reflected on this page with an updated date.
          </p>

          <h2 className="text-xl font-serif font-bold text-[#132E27] mt-6 mb-3">
            7. Contact Us
          </h2>
          <p className="text-[#132E27]/80 mb-4">
            If you have any questions or concerns about our Privacy Policy,
            please contact us at:
          </p>

          <div className="bg-[#FAF5ED] rounded-2xl p-5 text-[#132E27] border border-[#E8DFC8]">
            📧 <strong>Email:</strong> vaishnaviyadav25march@gmail.com
          </div>
        </div>
      </div>

      <Footerpage />
    </>
  );
}
