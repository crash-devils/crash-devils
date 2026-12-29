import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Analytics from "@/shared/components/Analytics/Analytics";
import { BRAND_IMAGE } from "@/shared/seo.mjs";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://crashdevils.com"),
  title: {
    default: "Crash Devils | Rapid MVP & Software Product Development",
    template: "%s | Crash Devils",
  },
  description:
    "Rapid MVP development for startups and businesses in Europe and beyond. Build web, mobile and AI products with transparent estimates and launch-focused engineering.",
  openGraph: {
    title: "Crash Devils | Rapid MVP & Software Product Development",
    description:
      "Rapid MVP development for startups and businesses in Europe and beyond. Build web, mobile and AI products with transparent estimates and launch-focused engineering.",
    url: "https://crashdevils.com",
    siteName: "Crash Devils",
    type: "website",
    images: [BRAND_IMAGE],
  },
  verification: {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  },
  twitter: {
    card: "summary_large_image",
    images: [BRAND_IMAGE.url],
    title: "Crash Devils | Rapid MVP & Software Product Development",
    description:
      "Rapid MVP development for startups and businesses in Europe and beyond. Build web, mobile and AI products with transparent estimates and launch-focused engineering.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}<Analytics /></body>
    </html>
  );
}
