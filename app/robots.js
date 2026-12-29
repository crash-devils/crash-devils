// Search access and model training are independent. Preserve default public-crawl
// permissions; keep the API endpoints out of crawler discovery.
const publicRules = { allow: "/", disallow: ["/api/"] };

export default function robots() {
  return {
    rules: [
      { userAgent: "*", ...publicRules },
      { userAgent: "OAI-SearchBot", ...publicRules },
      { userAgent: "PerplexityBot", ...publicRules },
      // Exclude non-marketing client demos from automatic model-training crawls.
      { userAgent: "GPTBot", allow: "/", disallow: ["/api/", "/srp", "/lundvt", "/phr_demo"] },
    ],
    sitemap: "https://crashdevils.com/sitemap.xml",
  };
}
