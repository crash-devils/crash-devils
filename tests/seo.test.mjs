import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { organization, homeStructuredData, pageMetadata, serviceStructuredData, asJsonLd, ORGANIZATION_ID, BRAND_IMAGE } from "../src/shared/seo.mjs";
import robots from "../app/robots.js";
import config from "../next.config.mjs";

const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("organization, website, service and social metadata share one identity", () => {
  assert.equal(organization["@id"], ORGANIZATION_ID);
  assert.equal(homeStructuredData["@graph"][1].publisher["@id"], ORGANIZATION_ID);
  const schema = serviceStructuredData({ name: "Test", description: "Test scope", path: "/test" });
  assert.equal(schema.provider["@id"], ORGANIZATION_ID);
  const m = pageMetadata({ title: "Test", description: "Test scope", path: "/test" });
  assert.equal(m.alternates.canonical, "/test");
  assert.equal(m.openGraph.url, "https://crashdevils.com/test");
  assert.equal(m.openGraph.images[0].url, BRAND_IMAGE.url);
  assert.equal(m.twitter.images[0], BRAND_IMAGE.url);
  assert.equal(asJsonLd({ dangerous: "</script>" }).includes("<"), false);
});

test("public search crawlers can access marketing pages without crawling APIs", () => {
  for (const ua of ["*", "OAI-SearchBot", "PerplexityBot"]) {
    const rule = robots().rules.find(r => r.userAgent === ua);
    assert.equal(rule.allow, "/");
    assert.ok(rule.disallow.includes("/api/"));
    assert.ok(!rule.disallow.includes("/"));
  }
  assert.equal(robots().sitemap, "https://crashdevils.com/sitemap.xml");
});

test("demos receive noindex and are absent from sitemap", async () => {
  const headers = await config.headers();
  for (const route of ["/srp", "/lundvt", "/phr_demo", "/api"]) {
    assert.ok(headers.some(h => h.source === route + "/:path*" && h.headers.some(x => x.key === "X-Robots-Tag" && x.value.includes("noindex"))));
    assert.ok(!read("app/sitemap.js").includes(route));
  }
  assert.ok(!read("app/sitemap.js").includes("new Date()"));
  assert.ok(read("app/sitemap.js").includes("/mvp-development-cost"));
});

test("each of nine case pages has one canonical, social metadata, valid JSON-LD and a portfolio link", () => {
  const slugs = readdirSync(new URL("../public/cases/", import.meta.url)).filter(slug => existsSync(new URL("../public/cases/" + slug + "/index.html", import.meta.url)));
  assert.equal(slugs.length, 9);
  for (const slug of slugs) {
    const s = read("public/cases/" + slug + "/index.html");
    assert.equal([...s.matchAll(/rel="canonical"/g)].length, 1);
    assert.ok(s.includes('href="https://crashdevils.com/cases/' + slug + '"'));
    assert.ok(s.includes('property="og:image"'));
    const schema = JSON.parse(s.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.equal(schema.author["@id"], ORGANIZATION_ID);
    assert.equal(schema.mainEntityOfPage, "https://crashdevils.com/cases/" + slug);
    assert.ok(s.includes('href="/cases"'));
  }
});

test("cost guide is discoverable and calculator remains linked", () => {
  for (const path of ["app/page.js","app/mvp-development/page.js","src/modules/Footer/Footer.jsx","src/modules/MvpEstimator/Estimator.jsx"]) assert.ok(read(path).includes("/mvp-development-cost"), path);
  const guide = read("app/mvp-development-cost/page.js");
  assert.ok(guide.includes('href="/mvp-calculator"'));
  assert.ok(guide.includes("not a binding quotation"));
  assert.ok(read("public/llms.txt").includes("https://crashdevils.com/mvp-development-cost"));
  assert.ok(!read("public/llms.txt").includes("/api/"));
});
