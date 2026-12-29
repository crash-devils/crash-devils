import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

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
    default: "Crash Devils | Rapid MVP & Product Development Studio",
    template: "%s | Crash Devils",
  },
  description:
    "Rapid product development for founders and businesses. We design, build, and launch focused web, mobile, and AI-powered MVPs, with transparent estimates and long-term engineering support.",
  openGraph: {
    title: "Crash Devils | Rapid MVP & Product Development Studio",
    description:
      "Rapid product development for founders and businesses. We design, build, and launch focused web, mobile, and AI-powered MVPs, with transparent estimates and long-term engineering support.",
    url: "https://crashdevils.com",
    siteName: "Crash Devils",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crash Devils | Rapid MVP & Product Development Studio",
    description:
      "Rapid product development for founders and businesses. We design, build, and launch focused web, mobile, and AI-powered MVPs, with transparent estimates and long-term engineering support.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
