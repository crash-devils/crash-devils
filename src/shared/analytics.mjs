// Local, privacy-minimal events. A configured consent-aware tag manager can consume these.
const events = new Set(["contact_request_sent", "newsletter_request_received", "mvp_estimate_completed", "mvp_budget_optimized", "mvp_quote_sent", "mvp_estimator_open"]);
export function trackEvent(event) {
  if (typeof window === "undefined" || !events.has(event)) return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event });
  } catch { /* Analytics must never interrupt the product flow. */ }
}
