// Fixed event names only. Consent is enforced by the first-party analytics runtime.
// No analytics call may contain user inputs, estimates, filenames or contact details.
const events = new Set(["contact_request_sent", "newsletter_request_received", "mvp_estimate_started", "mvp_estimate_completed", "mvp_budget_requested", "mvp_budget_optimized", "mvp_quote_sent"]);
export function trackEvent(event) {
  if (typeof window === "undefined" || !events.has(event)) return;
  try { window.crashDevilsAnalytics?.track(event); }
  catch { /* Analytics must never interrupt the product flow. */ }
}
