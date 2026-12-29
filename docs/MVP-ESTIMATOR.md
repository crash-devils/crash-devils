# Crashdevils AI MVP estimator — Next.js

Production route: `/mvp-calculator`; server route: `/api/mvp-estimator`.
This replaces the standalone Lovable transport with the company's own OpenAI Responses API adapter, preserving and refining the original pricing catalog and optimizer. No new npm dependencies or server are needed. The existing Resend email integration is reused for opted-in quote enquiries.

## Configure before public launch

In Vercel project **crash-devils**, set **both Preview and Production**:

- `OPENAI_API_KEY`: API project key with billing enabled. Do not expose it in browser or NEXT_PUBLIC variables.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST credentials for the atomic hourly and daily rate limiter (shared across function instances).
- `ESTIMATOR_SESSION_SECRET`: a unique cryptographically random secret, at least 32 characters (e.g. `openssl rand -hex 32`). Never commit it.
- `RESEND_API_KEY`: existing website's email key; needed for quote emails to info@crashdevils.com.

Optional server-only settings: `ESTIMATOR_OPENAI_MODEL` (defaults to gpt-6.2-sol), `ESTIMATOR_SELL_RATE_EUR` (defaults to 25), `ESTIMATOR_IP_HOURLY_LIMIT` (45 weighted units), `ESTIMATOR_DAILY_LIMIT` (250 weighted units). File reads cost 4 limiter units; a quote costs 3; other requests cost 1. This is a request limit, not a financial guarantee or exact token budget. Configure OpenAI project usage alerts and review actual costs. Preview and production counters use separate namespaces. Rate limit storage fails closed; without the four required secrets the estimator is deliberately unavailable, with contact fallback. No Redis keys are shared with the browser. Redeploy after setting environment variables.

Local development: with a local OpenAI key and signing secret, local non-production Next.js scripts can run without Redis. Never use local development as public hosting. API provider calls have a timeout and bounded output; request limits and valid formats are enforced before invoking provider. No LLM-generated prices are accepted.

## Estimate logic

- AI asks product questions (up to 6 answers) and selects strictly enumerated catalog modules/complexity/quantities, roles and workflows, dependencies and product-specific feature blocks. The model also supplies initial must/should/could ranking; mandatory dependencies and access/security constraints are independently enforced. The model has no hours/rate/price data.
- The server computes full internal range from the existing illustrative catalog, platform effort, discovery, design, setup, QA, project management, contingency and deployment. The internal rate and hours remain on the server. Catalog and heuristics still need calibration using actual deliveries.
- Starting target = 80% of original lower estimate, rounded upward. Deterministic optimizer tries to reach that starting figure with an honest lean scope. If it cannot, show the feasible minimum instead. Public UI shows only one starting figure and product blocks for the **actual** priced first release. No arbitrary discount. A budget target can go down to 30% of displayed starting price; another 20% discount is never applied to a revised scope. Budget optimization starts from the actual displayed lean scope, preserving its deferred features, simplified modules, platform choice and rapid approach. A lower budget request cannot increase the price or restore work.
- Rapid approach can compress nonessential discovery and planning, and reduce design iterations, not essential QA/security, architecture or deployment quality. No guarantee that a target is feasible. Alternative prototype is explicitly not software.
- User input and file summaries are untrusted; no tools executed by the estimator model. Signed one-hour scope tokens contain only product context and module selection/prioritization, no internal cost or rate data; server checks signature and recomputes.
- Products outside the heuristics need manual technical review. All estimates retain the mandatory preliminary/non-binding disclaimer.
- Uploads: 5 files (2 MB each; chosen below the default Vercel request-body limit), separate requests, ephemeral memory only. TXT/MD/CSV decoded and bounded locally; images/PDF/DOCX sent to OpenAI using inline input for a bounded requirements summary; supported signatures, DOCX central directory/encryption/macro guards, PDF basic encryption/page heuristic checks. No external URL fetch. PDF inspection is a basic check, not certification or a full parser; unsupported/unreadable content is rejected. OpenAI may apply its own data-retention policies; request `store:false` and do not claim zero provider retention. PDF/Word/images are summaries, not exhaustive extraction. User is warned not to submit sensitive data or secrets. No raw file storage or logging. Quote email is opt-in and includes original text, answers, file names, derived scope, public price and internal estimate; no raw uploaded files.
- Quote delivery uses text-only Resend email; confirms only after provider accepts the message. No CRM or persisted database is introduced. Confirm arrival in inbox before production launch.

## Verification

Run the deterministic, mocked-provider, validation, token and rate-limit tests:
```sh
node --test tests/mvp-estimator.test.mjs
```

On protected Preview, with configured environment, verify real calls for a simple website, SaaS checkout/admin, marketplace with booking, and mobile/AI project; a real document and screenshot; missing/suspect files; product blocks; 20% and 70% budget scenarios (including infeasible target); mobile layout; original/revised comparison; quote email (use an authorized test submission); copy and print. Confirm Redis counters and provider cost. Never merge before working Preview and explicit production readiness. No fabricated provider responses or fake quote success.
