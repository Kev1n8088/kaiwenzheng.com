// Contact form backend for kaiwenzheng.com.
// POST /api/contact  (name, email, message, cf-turnstile-response; "website" is a hidden spam trap)
//  1. checks the Cloudflare Turnstile token (blocks bots),
//  2. emails the message to CONTACT_TO through Cloudflare Email Routing.
// Everything else is served from the static site (./public).
//
// Secrets (Cloudflare dashboard → this Worker → Settings → Variables and Secrets, type "Secret"):
//   TURNSTILE_SECRET  Turnstile widget secret key
//   CONTACT_TO        where messages go; must be a verified Email Routing destination address
import { EmailMessage } from "cloudflare:email";

const FROM = "website@kaiwenzheng.com"; // any address on the domain; it only sends
const LIMITS = { name: 100, email: 200, message: 5000 };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: { Allow: "POST" } });
      return handleContact(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  const wantsJson = (request.headers.get("Accept") || "").includes("application/json");
  const reply = (ok, error, status = ok ? 200 : 400) =>
    wantsJson
      ? Response.json(ok ? { ok: true } : { ok: false, error }, { status })
      : Response.redirect(new URL(ok ? "/?sent=1#contact" : "/?sent=0#contact", request.url).toString(), 303);

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(false, "Invalid form submission.");
  }

  // Bots fill in the hidden field; pretend success so they learn nothing.
  if (String(form.get("website") || "").trim() !== "") return reply(true);

  const name = oneLine(form.get("name")).slice(0, LIMITS.name);
  const email = oneLine(form.get("email")).slice(0, LIMITS.email);
  const message = String(form.get("message") || "").trim();
  if (!name || !email || !message) return reply(false, "Please fill in your name, email and message.");
  if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email)) return reply(false, "That email address doesn't look right.");
  if (message.length > LIMITS.message) return reply(false, `Please keep the message under ${LIMITS.message} characters.`);

  // Tolerate stray spaces, quotes or <brackets> pasted into the secret.
  const to = String(env.CONTACT_TO || "").trim().replace(/^["'<\s]+|["'>\s]+$/g, "");
  if (!env.TURNSTILE_SECRET || !to) return reply(false, "The contact form isn't set up yet.", 503);

  const passed = await checkTurnstile(env.TURNSTILE_SECRET, form.get("cf-turnstile-response"), request.headers.get("CF-Connecting-IP"));
  if (!passed) return reply(false, "The spam check failed. Please try again.", 403);

  const body =
    `From: ${name} <${email}>\n` +
    `Sent: ${new Date().toISOString()}\n` +
    `Page: ${request.headers.get("Referer") || "unknown"}\n\n` +
    message + "\n";

  const raw = [
    `From: "kaiwenzheng.com contact form" <${FROM}>`,
    `To: <${to}>`,
    `Reply-To: ${encodeWord(name)} <${email}>`,
    `Subject: ${encodeWord(`Website message from ${name}`)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@kaiwenzheng.com>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64Lines(body),
  ].join("\r\n");

  try {
    await env.CONTACT_EMAIL.send(new EmailMessage(FROM, to, raw));
  } catch (err) {
    // Visible in Cloudflare: Workers & Pages → kaiwenzheng-com → Logs.
    console.error(JSON.stringify({
      event: "contact_send_failed",
      error: String(err && err.message || err),
      to_domain: to.split("@")[1] || "(no @ in CONTACT_TO)",
      to_length: to.length,
      from: FROM,
    }));
    return reply(false, "Your message couldn't be sent right now. Please try again later.", 502);
  }
  return reply(true);
}

async function checkTurnstile(secret, token, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append("secret", secret);
  body.append("response", String(token));
  if (ip) body.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    const data = await r.json();
    return data.success === true;
  } catch {
    return false;
  }
}

// Strips line breaks so user input can't add extra email headers.
function oneLine(v) {
  return String(v || "").replace(/[\r\n]+/g, " ").trim();
}

function utf8Base64(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

// RFC 2047 encoded-word, so names/subjects with any characters are safe in headers.
function encodeWord(text) {
  return `=?UTF-8?B?${utf8Base64(text)}?=`;
}

function base64Lines(text) {
  return utf8Base64(text).replace(/.{1,76}/g, "$&\r\n").trimEnd();
}
