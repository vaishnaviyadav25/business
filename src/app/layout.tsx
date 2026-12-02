import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/layout/Navigation";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";

// ✅ Google Fonts
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// ✅ GLOBAL SEO METADATA
export const metadata: Metadata = {
  metadataBase: new URL("https://vaishi.vercel.app"),

  title: {
    default: "Made by Vaishi | Crochet & Gift Hampers",
    template: "%s | Made by Vaishi",
  },

  description:
    "Made by Vaishi: crochet, embroidery and personalised gift hampers made with love. Custom orders available across India.",

  keywords: [
    "Made by Vaishi",
    "crochet flowers",
    "handmade crochet",
    "embroidery gifts",
    "gift hampers",
    "personalised gift hampers",
    "custom crochet orders",
    "handmade gifts India",
    "macrame keychains",
    "beaded accessories",
  ],

  authors: [{ name: "Made by Vaishi" }],
  creator: "Made by Vaishi",
  publisher: "Made by Vaishi",

  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",

  openGraph: {
    title: "Made by Vaishi | Crochet & Gift Hampers",
    description:
      "Made by Vaishi: crochet, embroidery and personalised gift hampers made with love. Custom orders available across India.",
    url: "https://vaishi.vercel.app",
    siteName: "Made by Vaishi",
    images: [
      {
        url: "/uploads/logo.png",
        width: 1200,
        height: 1200,
        alt: "Made by Vaishi logo",
      },
    ],
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Made by Vaishi | Crochet & Gift Hampers",
    description:
      "Made by Vaishi: crochet, embroidery and personalised gift hampers made with love. Custom orders available across India.",
    images: ["/uploads/logo.png"],
  },

  robots: {
    index: true,
    follow: true,
  },
};

// ✅ ROOT LAYOUT
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* 🔹 Favicon & App Icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />

        {/* 🔹 Domain Verifications */}
        <meta
          name="google-site-verification"
          content="DH-TpGgm-OrhsRnnst8fBWHcDsdEr8tp4Rf_C0Bqz9E"
        />
        <meta
          name="p:domain_verify"
          content="48a48a0bc656c4618998b020e156f197"
        />

        {/* 🔹 Theme Color */}
        <meta name="theme-color" content="#FAF5ED" />

        {/* 🔹 Structured Data (Brand Schema) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Made by Vaishi",
              url: "https://vaishi.vercel.app",
              logo: "https://vaishi.vercel.app/uploads/logo.png",
              sameAs: [
                "https://www.instagram.com/vaishi.crochets/?hl=en",
                "https://www.pinterest.com/vaishiart",
              ],
            }),
          }}
        />
      </head>

      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#FAF5ED] text-[#132E27]`}
      >
        <Navigation />
        <main className="pt-[86px] sm:pt-28 md:pt-32">{children}</main>
        <FloatingWhatsApp />
      </body>
    </html>
  );
}
