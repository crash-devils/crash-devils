/* CrashDevils analytics: opt-in, first-party UI, no project or contact payloads. */
(() => {
  "use strict";
  if (!["crashdevils.com", "www.crashdevils.com"].includes(location.hostname) || window.crashDevilsAnalytics) return;
  const ID = "G-YFY6WWTGNH";
  const KEY = "crashdevils.analytics-consent.v1";
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  const ORIGIN = "https://crashdevils.com";
  const PATHS = new Set(["/", "/services", "/mvp-development", "/web-development", "/mobile-development", "/ai-development", "/product-development", "/mvp-calculator", "/mvp-development-cost", "/cases", "/cases/adtech", "/cases/car-devils", "/cases/fiverr", "/cases/gambit", "/cases/health", "/cases/job-devils", "/cases/mitsubishi-club", "/cases/playworks", "/cases/wellnessliving"]);
  const EVENTS = new Set(["contact_request_sent", "newsletter_request_received", "mvp_estimate_started", "mvp_estimate_completed", "mvp_budget_requested", "mvp_budget_optimized", "mvp_quote_sent", "contact_email_click", "contact_phone_click"]);
  const DENIED = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
  const GRANTED = { ...DENIED, analytics_storage: "granted" };
  let choice = null, configured = false, previousPage = "", lastPath = "", uiOpen = false, ui;
  let landingReferrer = "", currentReferrer = "";
  try {
    const ref = new URL(document.referrer);
    if (["https:", "http:"].includes(ref.protocol)) landingReferrer = ref.origin + "/";
  } catch {}
  currentReferrer = landingReferrer;
  const path = () => location.pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "") || "/";
  const allowed = () => PATHS.has(path());
  function readChoice() {
    try {
      const parsed = JSON.parse(localStorage.getItem(KEY));
      if (parsed && ["yes", "no"].includes(parsed.choice) && Number.isFinite(parsed.at) && Date.now() >= parsed.at && Date.now() - parsed.at < MAX_AGE) return parsed.choice;
    } catch {}
    return null;
  }
  function pageLocation() {
    const url = new URL(path(), ORIGIN);
    const params = new URLSearchParams(location.search);
    // Keep only conventional, short campaign labels. Never forward arbitrary query strings or hashes.
    for (const key of ["utm_source", "utm_medium", "utm_campaign"]) {
      const value = params.get(key);
      if (value && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,63}$/.test(value) && !/\d{7,}/.test(value)) url.searchParams.set(key, value);
    }
    return url.href;
  }
  function pageContext() {
    return { page_location: pageLocation(), page_title: document.title.slice(0, 150), page_referrer: currentReferrer };
  }
  function clearAnalyticsCookies() {
    for (const name of document.cookie.split(";").map(item => item.split("=")[0].trim()).filter(name => /^_ga(?:_|$)/.test(name))) {
      for (const domain of ["", "; domain=crashdevils.com", "; domain=.crashdevils.com", "; domain=" + location.hostname]) {
        document.cookie = name + "=; Max-Age=0; path=/" + domain + "; SameSite=Lax; Secure";
      }
    }
  }
  function initializeTag() {
    if (configured) return;
    configured = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", DENIED);
    window.gtag("consent", "update", GRANTED);
    window.gtag("js", new Date());
    window.gtag("set", { allow_google_signals: false, allow_ad_personalization_signals: false, ...pageContext() });
    window.gtag("config", ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, ...pageContext() });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    script.referrerPolicy = "origin";
    document.head.appendChild(script);
  }
  function send(name, params = {}) {
    if (choice !== "yes" || !allowed() || !configured) return;
    try {
      const context = pageContext();
      window.gtag("set", context);
      window.gtag("event", name, { ...context, ...params, send_to: ID });
    } catch { /* Analytics must not interrupt product flows. */ }
  }
  function pageChanged() {
    if (!allowed()) {
      if (ui) ui.hidden = true;
      if (configured) window["ga-disable-" + ID] = true;
      lastPath = "";
      return;
    }
    if (ui) ui.hidden = false;
    if (choice !== "yes") return;
    window["ga-disable-" + ID] = false;
    const current = path();
    if (current === lastPath) return;
    currentReferrer = previousPage || landingReferrer;
    initializeTag();
    send("page_view");
    if (current === "/mvp-calculator") send("mvp_estimator_open");
    previousPage = ORIGIN + current;
    lastPath = current;
  }
  function track(event) {
    if (!EVENTS.has(event) || choice !== "yes" || !allowed()) return;
    send(event);
    if (event === "contact_request_sent" || event === "mvp_quote_sent") {
      send("generate_lead", { lead_type: event === "mvp_quote_sent" ? "mvp_quote" : "contact" });
    }
  }
  function applyChoice(value, persist = true) {
    const changed = choice !== value;
    choice = value;
    if (persist) {
      try { localStorage.setItem(KEY, JSON.stringify({ choice: value, at: Date.now() })); } catch {}
    }
    if (value === "yes") {
      window["ga-disable-" + ID] = false;
      if (configured && changed) window.gtag("consent", "update", GRANTED);
      pageChanged();
    } else {
      window["ga-disable-" + ID] = true;
      if (configured && changed) window.gtag("consent", "update", DENIED);
      clearAnalyticsCookies();
      lastPath = "";
      previousPage = "";
      currentReferrer = landingReferrer;
    }
    uiOpen = value === null;
    render();
  }
  function render() {
    if (!ui) return;
    const panel = ui.querySelector(".cd-analytics-panel");
    const settings = ui.querySelector(".cd-analytics-settings");
    panel.hidden = !uiOpen;
    settings.hidden = uiOpen;
    ui.hidden = !allowed();
  }
  function buildUI() {
    ui = document.createElement("aside");
    ui.id = "cd-analytics";
    ui.setAttribute("aria-label", "Website analytics preferences");
    // All markup is static; no user input is interpolated.
    ui.innerHTML = '<div class="cd-analytics-panel" hidden><strong>Optional analytics</strong><p>We use Google Analytics to understand visits and improve our website. Analytics cookies are optional; rejecting them will not affect the MVP calculator or contact forms.</p><p><a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer">How Google uses data</a>. You can change your choice anytime.</p><div class="cd-analytics-actions"><button type="button" data-choice="no">Reject analytics</button><button type="button" data-choice="yes">Accept analytics</button></div></div><button hidden class="cd-analytics-settings" type="button">Cookie settings</button>';
    ui.querySelector(".cd-analytics-settings").addEventListener("click", () => { uiOpen = true; render(); ui.querySelector("[data-choice=no]").focus(); });
    for (const button of ui.querySelectorAll("[data-choice]")) button.addEventListener("click", () => { applyChoice(button.dataset.choice); ui.querySelector(".cd-analytics-settings").focus(); });
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "/analytics.css";
    document.head.appendChild(css);
    document.body.appendChild(ui);
    render();
  }
  window.crashDevilsAnalytics = { track, pageChanged };
  document.addEventListener("click", event => {
    const anchor = event.target?.closest?.("a[href]");
    if (!anchor) return;
    const href = anchor.getAttribute("href") || "";
    if (/^mailto:/i.test(href)) track("contact_email_click");
    else if (/^tel:/i.test(href)) track("contact_phone_click");
  }, true);
  window.addEventListener("cd:analytics-navigation", pageChanged);
  window.addEventListener("storage", event => { if (event.key === KEY || event.key === null) applyChoice(readChoice(), false); });
  choice = readChoice();
  uiOpen = choice === null;
  buildUI();
  if (choice === "yes") pageChanged();
  else window["ga-disable-" + ID] = true;
})();
