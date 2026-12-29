"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";

export default function Analytics() {
  const pathname = usePathname();
  useEffect(() => {
    window.dispatchEvent(new Event("cd:analytics-navigation"));
  }, [pathname]);
  return <Script id="crashdevils-analytics" src="/analytics.js" strategy="afterInteractive" />;
}
