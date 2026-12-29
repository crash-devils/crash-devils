# IndexNow — Crash Devils

The public key in `public/<key>.txt` proves control of the host. It is not an OpenAI, Vercel or other service credential. Do not publish it in SEO-facing content or the sitemap.

`.github/workflows/indexnow.yml` runs only for relevant changes on main, waits for Vercel's successful status for that commit, verifies the live key and sitemap, and submits public marketing URLs to the IndexNow network. It requests read-only GitHub permissions, no external secrets. The first addition of the ownership file triggers an initial notification of all current marketing URLs. Later pushes map changed pages/components to their public URLs; API and private proposal/demo URLs are never submitted. A manual workflow run can resubmit the current sitemap if needed, e.g. after a failed deployment notification—not on a recurring timer. Check Actions logs for HTTP 200 (received) or 202 (received, ownership validation pending); neither guarantees indexing.

From the repo root, after successful production deployment:
- Preview batch: `node scripts/indexnow.mjs --all --dry-run`
- Initial/recovery submission: `node scripts/indexnow.mjs --all`
- Submit relevant changed URLs: `node scripts/indexnow.mjs BASE_SHA HEAD_SHA`

Use Bing Webmaster Tools > IndexNow to verify URL receipt. Google Search Console and Bing sitemap remain configured independently. Do not resubmit unchanged pages routinely.
