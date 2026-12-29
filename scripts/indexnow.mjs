import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const SITE = "https://crashdevils.com";
const endpoint = "https://api.indexnow.org/indexnow";
const knownMarketing = new Set(["/","/services","/mvp-development","/web-development","/mobile-development","/ai-development","/product-development","/mvp-calculator","/mvp-development-cost","/cases"]);
const excluded = /^\/(?:api|srp|lundvt|phr_demo)(?:\/|$)/;
const safePath = /^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)?)?$/;

export function parseSitemap(xml) {
  const paths = new Set();
  for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const url = new URL(match[1]);
    if (url.origin !== SITE || url.search || url.hash || excluded.test(url.pathname) || !safePath.test(url.pathname)) continue;
    paths.add(url.pathname);
  }
  if (!paths.has("/")) throw new Error("Missing canonical home page in production sitemap");
  return paths;
}

export function changedPaths(changes, sitemap, initial = false) {
  const result = new Set();
  const add = p => { if (sitemap.has(p)) result.add(p); };
  const all = () => { for (const p of sitemap) add(p); };
  const services = () => { for (const p of ["/","/services","/mvp-development","/web-development","/mobile-development","/ai-development","/product-development","/mvp-development-cost"]) add(p); };
  if (initial) return [...sitemap].sort();
  for (const { status, file } of changes) {
    if (/^public\/[a-f0-9]{32}\.txt$/.test(file) && status === "A") { all(); continue; }
    if (/^app\/(?:layout|globals\.css)|^src\/shared\/seo\.mjs|^public\/assets\//.test(file)) { all(); continue; }
    const route = file.match(/^app\/(?:([a-z0-9-]+)\/)?page\.[jt]sx?$/);
    if (route) {
      const p = route[1] ? "/" + route[1] : "/";
      // Existing public routes only, or formerly published known marketing URLs
      // removed by this commit. Never notify about API/demo paths.
      if (sitemap.has(p) || (status === "D" && knownMarketing.has(p))) result.add(p);
      continue;
    }
    const staticCase = file.match(/^public\/cases\/([a-z0-9-]+)\/(.+)$/);
    if (staticCase) {
      const [, slug, resource] = staticCase;
      if (slug === "css") { for (const p of sitemap) { if (p === "/cases" || p.startsWith("/cases/")) add(p); } }
      else {
        const p = "/cases/" + slug;
        if (sitemap.has(p) || (status === "D" && resource === "index.html")) result.add(p);
        add("/cases");
        services();
      }
      continue;
    }
    if (file.startsWith("src/modules/Services/")) { services(); continue; }
    if (file.startsWith("src/modules/CasesPage/")) { add("/cases"); services(); continue; }
    if (file.startsWith("src/modules/MvpEstimator/") || file.startsWith("src/estimator/") || file.startsWith("app/api/mvp-estimator/")) { add("/mvp-calculator"); continue; }
    if (file.startsWith("src/modules/") || file.startsWith("src/shared/components/")) add("/");
  }
  return [...result].filter(p => !excluded.test(p) && safePath.test(p)).sort();
}

export async function publish({ key, changes = [], initial = false, dryRun = false, fetcher = fetch }) {
  if (!/^[a-f0-9]{32}$/.test(key)) throw new Error("Invalid IndexNow ownership key");
  const keyLocation = SITE + "/" + key + ".txt";
  const keyResponse = await fetcher(keyLocation, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) throw new Error("Production ownership key not available yet. Do not send URLs.");
  const sitemapResponse = await fetcher(SITE + "/sitemap.xml", { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(15000) });
  if (!sitemapResponse.ok) throw new Error("Could not read the production sitemap");
  const sitemap = parseSitemap(await sitemapResponse.text());
  const urls = changedPaths(changes, sitemap, initial).map(path => SITE + path);
  if (!urls.length || dryRun) return { count: urls.length, urls, status: null, dryRun };
  const response = await fetcher(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host: "crashdevils.com", key, keyLocation, urlList: urls }),
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  // 202 means the URLs were received, but key verification is pending.
  if (![200,202].includes(response.status)) throw new Error("IndexNow submission failed: HTTP " + response.status);
  return { count: urls.length, urls, status: response.status, dryRun: false };
}

async function main() {
  const keyFiles = readdirSync("public").filter(file => /^[a-f0-9]{32}\.txt$/.test(file));
  if (keyFiles.length !== 1) throw new Error("Expected exactly one IndexNow ownership file");
  const key = readFileSync("public/" + keyFiles[0], "utf8").trim();
  if (keyFiles[0] !== key + ".txt") throw new Error("IndexNow key file mismatch");
  const args = process.argv.slice(2);
  const initial = args.includes("--all");
  const dryRun = args.includes("--dry-run");
  const [base, head] = args.filter(x => !x.startsWith("--"));
  if (!initial && (!/^[0-9a-f]{40}$/.test(base || "") || !/^[0-9a-f]{40}$/.test(head || ""))) throw new Error("Usage: node scripts/indexnow.mjs BASE_SHA HEAD_SHA [--dry-run] or --all");
  const raw = initial ? "" : execFileSync("git", ["diff", "--name-status", "--no-renames", base, head], { encoding: "utf8" });
  const changes = raw.trim().split("\n").filter(Boolean).map(line => { const [status, ...file] = line.split("\t"); return { status, file: file.join("\t") }; });
  const result = await publish({ key, changes, initial, dryRun });
  console.log(JSON.stringify(result, null, 2));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch(error => { console.error(error.message); process.exitCode = 1; });
