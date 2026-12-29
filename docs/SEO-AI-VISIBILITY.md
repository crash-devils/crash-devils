# Crash Devils — organic search & AI visibility

Priority: qualified MVP/project inquiries, first Europe (English-language content), then other English-speaking markets. These are keyword hypotheses, not measured keyword volumes or guaranteed rankings.

| URL | Primary search intent |
| --- | --- |
| /mvp-development | MVP development services / startup MVP development company |
| /mvp-calculator | MVP cost calculator / AI MVP estimator |
| /mvp-development-cost | How much does MVP development cost? |
| /web-development | SaaS and web application development |
| /mobile-development | iOS and Android mobile app development |
| /ai-development | AI integration, AI agent development, workflow automation |
| /product-development | Existing software product development / engineering support |
| /cases | Relevant product engineering experience |

## Webmaster activation (requires account access)
1. Google Search Console: add Domain property `crashdevils.com` and verify by DNS TXT. Alternatively verify the `https://crashdevils.com/` URL-prefix property using the Google HTML verification meta value set as Vercel `GOOGLE_SITE_VERIFICATION` in Production and redeploy. Submit `https://crashdevils.com/sitemap.xml`. Inspect the homepage, MVP development, MVP calculator, cost guide, and service pages, then request indexing as appropriate.
2. Bing Webmaster Tools: import verified Search Console property or verify directly by DNS/meta value `BING_SITE_VERIFICATION` and redeploy. Submit the same sitemap. Configure IndexNow with the real ownership key and submission process after verification. Do not claim indexing until verified.
3. Review Search Console's index coverage, query impressions, clicks and site performance, plus Bing's AI Performance report if available. Track successful website inquiry and estimator quote events when GA4/GTM is connected.
4. Monthly: review high-intent queries and actual qualified leads; use real cases, firsthand product lessons and evidence to improve pages. Avoid doorway city pages, keyword-stuffed pages, fictional testimonials and bulk AI-generated content.

## AI crawler signals
OAI-SearchBot and PerplexityBot can crawl public marketing pages. API paths are disallowed. Client proposal demos have X-Robots-Tag noindex, nofollow; this is NOT access control. GPTBot is separate from search, and its existing public page permission is preserved; demo paths are disallowed for GPTBot. `llms.txt` is an optional readable directory, not a Google ranking signal or a guarantee of inclusion. No user enquiry data or internal prices are in it.

Official references:
- https://developers.openai.com/api/docs/bots
- https://docs.perplexity.ai/docs/resources/perplexity-crawlers
- https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a
