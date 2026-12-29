import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../public/analytics.js", import.meta.url), "utf8");
const id = "G-YFY6WWTGNH";
function boot(url = "https://crashdevils.com/", saved = null) {
  const requests = [], listeners = {}, buttons = {};
  const location = new URL(url);
  const el = (tag) => ({ tag, hidden: false, dataset: {}, addEventListener(name, fn) { this[name] = fn; }, focus() {}, setAttribute() {}, querySelector(selector) { return buttons[selector] ||= el(selector); }, querySelectorAll() { return ["no", "yes"].map(choice => { const b = this.querySelector("[data-choice="+choice+"]"); b.dataset.choice = choice; return b; }); } });
  const doc = { title: "CrashDevils", referrer: "https://www.google.com/search?q=PRIVATE", cookie: "", createElement: el, head: {appendChild(node){ requests.push(node.src || node.href); }}, body: {appendChild(){}}, addEventListener(name, fn){listeners[name]=fn;} };
  const ctx = { URL, URLSearchParams, Date, location, document: doc, localStorage: {getItem:()=>saved, setItem:(key, value)=>{saved=value;}}, addEventListener:(name, fn)=>{listeners[name]=fn;} };
  ctx.window=ctx;
  vm.runInNewContext(source,ctx);
  const calls = () => Array.from(ctx.dataLayer||[], args=>Array.from(args));
  const events = () => calls().filter(x=>x[0]==="event");
  const scripts = () => requests.filter(url=>url.includes("googletagmanager"));
  const choose = value => buttons["[data-choice="+value+"]"].click();
  return { ctx, calls, events, scripts, choose, listeners, location, doc };
}
test("no tag, no events before consent; refusal also blocks tracking", () => {
  const b=boot();
  b.ctx.crashDevilsAnalytics.track("contact_request_sent");
  assert.equal(b.scripts().length,0);
  assert.equal(b.events().length,0);
  b.choose("no");
  b.ctx.crashDevilsAnalytics.track("mvp_quote_sent");
  assert.equal(b.scripts().length,0);
  assert.equal(b.events().length,0);
});
test("accept loads tag, denies advertising, sends a single sanitized pageview", () => {
  const b=boot("https://crashdevils.com/?email=private@example.com&utm_source=linkedin&utm_campaign=launch#token");
  b.choose("yes");
  assert.equal(b.scripts().length,1);
  assert.equal(b.calls()[0][1],"default");
  assert.equal(b.calls()[0][2].analytics_storage,"denied");
  assert.equal(b.calls()[1][2].analytics_storage,"granted");
  assert.equal(b.calls()[1][2].ad_storage,"denied");
  assert.equal(b.events().length,1);
  assert.equal(b.events()[0][1],"page_view");
  assert.equal(b.events()[0][2].page_location,"https://crashdevils.com/?utm_source=linkedin&utm_campaign=launch");
  assert.equal(b.events()[0][2].page_referrer,"https://www.google.com/");
  b.listeners["cd:analytics-navigation"]();
  assert.equal(b.events().length,1);
});
test("each completed lead emits exactly one generate_lead; newsletter and arbitrary events do not", () => {
  const b=boot();b.choose("yes");
  for (const e of ["contact_request_sent","mvp_quote_sent","newsletter_request_received","mvp_estimate_completed","private@example.com"]) b.ctx.crashDevilsAnalytics.track(e);
  const lead=b.events().filter(x=>x[1]==="generate_lead");
  assert.equal(lead.length,2);
  assert.deepEqual(lead.map(x=>x[2].lead_type),["contact","mvp_quote"]);
  assert.ok(!JSON.stringify(b.events()).includes("private@example.com"));
});
test("SPA navigation tracks unique pages and calculator open, excludes private proposals", () => {
  const b=boot();b.choose("yes");b.location.pathname="/mvp-calculator";b.listeners["cd:analytics-navigation"]();b.listeners["cd:analytics-navigation"]();
  assert.deepEqual(b.events().map(x=>x[1]),["page_view","page_view","mvp_estimator_open"]);
  assert.equal(b.events()[1][2].page_referrer,"https://crashdevils.com/");
  b.location.pathname="/srp";b.listeners["cd:analytics-navigation"]();b.ctx.crashDevilsAnalytics.track("contact_request_sent");
  assert.equal(b.events().length,3);assert.equal(b.ctx["ga-disable-"+id],true);
});
test("revoking consent disables further analytics, reaccepting restores tracking", () => {
  const b=boot();b.choose("yes");b.choose("no");b.ctx.crashDevilsAnalytics.track("contact_request_sent");
  assert.equal(b.ctx["ga-disable-"+id],true);assert.equal(b.events().length,1);
  b.choose("yes");
  assert.equal(b.ctx["ga-disable-"+id],false);assert.equal(b.scripts().length,1);
  assert.equal(b.events().length,2);
});
test("existing consent works on a case page and previews are excluded", () => {
  const saved=JSON.stringify({choice:"yes",at:Date.now()});
  const b=boot("https://crashdevils.com/cases/car-devils/index.html",saved);
  assert.equal(b.events()[0][2].page_location,"https://crashdevils.com/cases/car-devils");
  assert.equal(boot("https://crash-devils-preview.vercel.app/",saved).scripts().length,0);
});
test("expired consent is not treated as consent", () => {
  const b=boot("https://crashdevils.com/",JSON.stringify({choice:"yes",at:Date.now()-190*86400000}));
  assert.equal(b.scripts().length,0);
});
