# CrashDevils analytics
GA4 stream: `G-YFY6WWTGNH` (public ID). This uses the direct Google tag, not a GTM container; do not install both for the same property.

## GA4 settings required
1. Admin → Data streams → CrashDevils Website → turn OFF Enhanced Measurement. Manual route page views avoid duplicates; automatic forms/site search must not collect arbitrary values.
2. Admin → Key events (or Events) → mark `generate_lead` as a key event. Do not separately mark both `contact_request_sent` and `mvp_quote_sent` if measuring total leads with `generate_lead`. Define event-scoped custom dimension `lead_type` for the breakdown if desired.
3. Realtime: visit the production site, accept optional analytics, navigate to the calculator. Observe page_view/mvp_estimator_open. Test rejection in a clean browser and check that no requests go to GA. Production-only; previews and proposal demos excluded.
4. No advertising or remarketing tags. Consent stored locally for 180 days; users can reject or change settings. No events before opt-in; no retroactive replay. This is a technical consent implementation, not a substitute for the company's full privacy notice.
5. Analytics events:
   - `page_view`, `mvp_estimator_open`, `mvp_estimate_started`, `mvp_estimate_completed`, `mvp_budget_requested`, `mvp_budget_optimized`.
   - `contact_request_sent`, `mvp_quote_sent`: successful API confirmation only; each also emits one `generate_lead` with `lead_type` (contact or mvp_quote).
   - `newsletter_request_received`: successful newsletter request, **not** counted as a sales lead.
   - `contact_email_click`, `contact_phone_click`: intent only, not a confirmed lead.
6. URL parameters are restricted to short conventional UTM campaign labels; avoid personal data in tracking links. No customer data, ideas, attachments, price amounts or form field values are passed as custom event parameters.
7. Update the path allowlist in public/analytics.js if adding new public marketing routes. Static case pages load the same script. Keep tender demos outside that allowlist.
