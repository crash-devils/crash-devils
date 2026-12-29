import { createHmac } from "node:crypto";
import { boundedBody, sameOrigin } from "../estimator/security.server.mjs";

const MAX_BODY_BYTES = 20 * 1024;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const error = (message, status) => Response.json({ error: message }, { status });

export function validateContact(body) {
  if (!body || typeof body !== "object" || typeof body.email !== "string") return null;
  const email = body.email.trim();
  if (email.length > 254 || !emailPattern.test(email) || /[\r\n]/.test(body.email)) return null;
  const kind = body.kind ?? (body.subject === "Newsletter Subscription" ? "newsletter" : "contact");
  if (kind === "newsletter") return { kind, email, subject: "Newsletter update request", message: "Please add this address to our updates list." };
  if (kind !== "contact") return null;
  const subject = body.subject ?? "";
  const message = body.message;
  if (typeof subject !== "string" || subject.length > 160 || /[\r\n]/.test(subject) || typeof message !== "string" || !message.trim() || message.length > 3000) return null;
  return { kind, email, subject: subject.trim() || "New contact form submission", message: message.trim() };
}

const LUA = `
local ip=tonumber(redis.call('GET',KEYS[1]) or '0')
local day=tonumber(redis.call('GET',KEYS[2]) or '0')
if ip>=3 or day>=100 then return 0 end
redis.call('INCR',KEYS[1])
redis.call('EXPIRE',KEYS[1],1800)
redis.call('INCR',KEYS[2])
redis.call('EXPIRE',KEYS[2],172800)
return 1
`;

export async function contactAllowed(request, fetcher = fetch) {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token, ESTIMATOR_SESSION_SECRET: secret } = process.env;
  if (!url || !token || !secret || secret.length < 32) return null;
  const address = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || (process.env.VERCEL ? "unknown" : request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()) || "unknown";
  const hash = createHmac("sha256", secret).update("contact-ip:" + address).digest("hex").slice(0,32);
  const stage = process.env.VERCEL_ENV === "preview" ? "preview" : "prod";
  const now = Date.now();
  try {
    const response = await fetcher(url, { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, signal: AbortSignal.timeout(4500), body: JSON.stringify(["EVAL", LUA, 2, "cd:contact:" + stage + ":ip:" + hash + ":" + Math.floor(now/900000), "cd:contact:" + stage + ":day:" + Math.floor(now/86400000)]) });
    if (!response.ok) return null;
    const { result } = await response.json();
    return result === 1 ? true : result === 0 ? false : null;
  } catch { return null; }
}

export function createContactHandler({ send, allowed = contactAllowed }) {
  return async function POST(request) {
    if (!sameOrigin(request)) return error("Request origin not allowed.", 403);
    if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return error("Expected JSON.", 415);
    let payload;
    try { payload = JSON.parse((await boundedBody(request, MAX_BODY_BYTES)).toString("utf8")); }
    catch (e) { return error(e.message === "too_large" ? "Message too large." : "Invalid request.", e.message === "too_large" ? 413 : 400); }
    const contact = validateContact(payload);
    if (!contact) return error("Enter a valid email address and project message.", 400);
    const permitted = await allowed(request);
    if (permitted === false) return error("Too many requests. Please try again later.", 429);
    if (permitted !== true) return error("Contact form temporarily unavailable. Please email info@crashdevils.com.", 503);
    try {
      const result = await send({
        from: "Crash Devils <noreply@crashdevils.com>",
        to: "info@crashdevils.com",
        replyTo: contact.email,
        subject: contact.subject,
        text: "From: " + contact.email + "\n\n" + contact.message,
      });
      if (result?.error || !result?.data?.id) return error("Could not send your message. Please email info@crashdevils.com or try again.", 502);
      return Response.json({ success: true });
    } catch { return error("Could not send your message. Please email info@crashdevils.com or try again.", 502); }
  };
}
