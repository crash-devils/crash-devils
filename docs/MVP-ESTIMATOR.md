# Crashdevils AI MVP estimator — Next.js

Production route: `/mvp-calculator`; server route: `/api/mvp-estimator`.
This replaces the standalone Lovable transport with the company's own OpenAI Responses API adapter, with an independently validated, bottom-up engineering estimate. No new npm dependencies or server are needed. The existing Resend email integration is reused for opted-in quote enquiries.

## Configure before public launch

In Vercel project **crash-devils**, set **both Preview and Production**:

- `OPENAI_API_KEY`: API project key with billing enabled. Do not expose it in browser or NEXT_PUBLIC variables.
- `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`: Upstash Redis REST credentials for the atomic hourly and daily rate limiter (shared across function instances).
- `ESTIMATOR_SESSION_SECRET`: a unique cryptographically random secret, at least 32 characters (e.g. `openssl rand -hex 32`). Never commit it.
- `RESEND_API_KEY`: existing website's email key; needed for quote emails to info@crashdevils.com.

Optional server-only settings: `ESTIMATOR_OPENAI_MODEL` (defaults to gpt-6.2-sol), `ESTIMATOR_SELL_RATE_EUR` (defaults to 25), `ESTIMATOR_IP_HOURLY_LIMIT` (45 weighted units), `ESTIMATOR_DAILY_LIMIT` (250 weighted units). File reads cost 4 limiter units; conversations and quotes cost 3; optimization costs 1. This is a request limit, not a financial guarantee or exact token budget. Configure OpenAI project usage alerts and review actual costs. Preview and production counters use separate namespaces. Rate limit storage fails closed; without the four required secrets the estimator is deliberately unavailable, with contact fallback. No Redis keys are shared with the browser. Redeploy after setting environment variables.

Local development: with a local OpenAI key and signing secret, local non-production Next.js scripts can run without Redis. Never use local development as public hosting. API provider calls have a 165-second timeout and bounded output (180-second Vercel function limit; verify project deployment support); request limits and valid formats are enforced before invoking provider. No LLM-generated prices are accepted.

## Estimate logic

- AI asks product questions (up to 6 answers) when material scope details are missing, then inventories requirements and maps them to product-specific engineering packages. The model estimates effort but never sees the commercial rate.
- The server computes the total range from validated engineering effort plus discovery, design, setup, QA, project management, contingency and deployment. The rate and internal ranges are not returned in plaintext. Calibrate with actual deliveries. V3 assumes proven SDKs, managed services and existing reusable patterns when feasible; never applies a blanket reduction to effort. For clear briefs, compact discovery and pragmatic design/coordination reduce overhead without reducing the integration/regression QA provision. Explicit product constraints override all examples.
- V3 first estimate covers **all requested first-release requirements**, with no automatic discount or deferral. Model produces a traceable requirements inventory, product-specific work packages, common implementation components and incremental feature effort. The server validates references and coverage, sums each shared component once across all active packages, adds marginal hours, adds separately priced delivery overhead and calculates EUR at the configured rate. Public UI shows the lower-bound price and actual product scope; detailed hours stay private. Only after a budget request, use compact discovery, explicitly separable deferrals and concrete reduced variants, protecting core functionality and quality. Targets down to 30% of the original estimate are supported, but infeasible targets are labelled honestly. V1 catalog modules remain as legacy tests, not the live endpoint.
- Rapid approach can compress nonessential discovery and planning, and reduce design iterations, not essential QA/security, architecture or deployment quality. No guarantee that a target is feasible. Alternative prototype is explicitly not software.
- User input and file summaries are untrusted; no tools executed by the estimator model. Authenticated encrypted one-hour scope tokens contain product context and private effort estimates; server verifies integrity and recalculates pricing.
- Products outside the heuristics need manual technical review. All estimates retain the mandatory preliminary/non-binding disclaimer.
- Uploads: 5 files (2 MB each; chosen below the default Vercel request-body limit), separate requests, ephemeral memory only. TXT/MD/CSV decoded and bounded locally; DOCX text extracted locally in document order from bounded ZIP XML (paragraphs, tables, headers and notes); PDF/images use comprehensive AI requirements extraction. Up to 50,000 characters per file / 100,000 total, reject rather than silently truncate; embedded graphics require separate review. Supported signatures, DOCX central directory/encryption/macro guards and PDF basic encryption/page heuristic checks. No external URL fetch. PDF inspection is a basic check, not certification or a full parser; unsupported/unreadable content is rejected. OpenAI may apply its own data-retention policies; request `store:false` and do not claim zero provider retention. PDF/image extraction may omit details; human review required. DOCX extraction covers text, not embedded visual details. User is warned not to submit sensitive data or secrets. No raw file storage or logging. Quote email is opt-in and includes original text, answers, file names, derived scope, public price and internal estimate; no raw uploaded files.
- Quote delivery uses text-only Resend email; confirms only after provider accepts the message. No CRM or persisted database is introduced. Confirm arrival in inbox before production launch.

## Verification

Run the deterministic, mocked-provider, validation, token and rate-limit tests:
```sh
node --test tests/mvp-estimator.test.mjs
```

On protected Preview, with configured environment, verify real calls for a simple website, SaaS checkout/admin, marketplace with booking, and mobile/AI project; a real document and screenshot; missing/suspect files; product blocks; 20% and 70% budget scenarios (including infeasible target); mobile layout; original/revised comparison; quote email (use an authorized test submission); copy and print. Confirm Redis counters and provider cost. Never merge before working Preview and explicit production readiness. No fabricated provider responses or fake quote success.

V3 session state uses authenticated AES-256-GCM encryption derived from ESTIMATOR_SESSION_SECRET, preventing clients from decoding private effort numbers; previous sessions must be recalculated. No new environment variables.

Regression: `node --test tests/*.test.mjs` covers the V3 full scope, unique shared component accounting, dependency-aware deferral, public metadata redaction, coverage, dependency validation, protected quality, budget adjustment, encrypted state and long DOCX extraction. Live model output still needs Preview verification on representative briefs.

V3 public estimates preserve detailed requirements and show only a preliminary lower-bound price. Private quote email separates shared implementation, incremental package work and delivery hours; the server filters model-written estimate metadata and contradicting delivery exclusions. Existing V2 estimate tokens require a fresh calculation.
