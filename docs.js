// docs.js — the Dashboard's „დოკუმენტები“ (Documents) tab: Wolt / Glovo / Bolt reports read from Gmail.
//
// Gmail connection (Google OAuth, read-only scope gmail.readonly):
//   GET  /api/dash/gmail/connect     (login required) → Google's sign-in page
//   GET  /api/gmail/callback         (open: Google returns here; checked by the one-time `state`)
//   POST /api/dash/gmail/disconnect  forget the connection (documents and files stay)
// Documents:
//   GET  /api/dash/docs?src=&q=&from=&to=   the list (newest first) + connection and sync state
//   POST /api/dash/docs/sync                read a little more from Gmail ({ pending } → the page asks again)
//   GET  /api/dash/docs/body?id=            one email's content (read from Gmail when opened)
//   GET  /api/dash/docs/file?fid=[&dl=1]    a saved file (PDF / XLSX / CSV …)
// Every hour a cron trigger of its own (wrangler.jsonc, "7 * * * *") calls scheduledDocs.
//
// Secrets (Cloudflare → Variables and Secrets, type Secret): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
// The redirect URI registered in Google Cloud must be <this site>/api/gmail/callback.
//
// Which emails: only the originals from the three official senders with their report subjects
// (forwards and replies come from someone else, so they are never taken):
//   Wolt  info@wolt.com           „… Wolt payout report …“
//   Glovo no-reply@glovoapp.com   „GLOVO GEORGIA - Invoicing Report …“
//   Bolt  info@bolt.eu            „ყოველკვირეული ანგარიში Bolt Food-სგან“ — no attachments: its XLSX / PDF links
//                                 are downloaded (CSV, the same data, stays a link); a link that needs a login
//                                 or has expired stays a link with a note.
// Files are copied into KV, so they stay when an email is deleted. The email itself is read from Gmail when
// opened; its plain text (first 1,500 characters) is kept for search and in case the email is gone.
//
// KV (free plan: ~1,000 writes a day, ~50 outside calls per run):
//   gmail:auth            { refresh, email, at, broken }
//   gmail:state:<state>   one-time sign-in check (10 minutes)
//   docs:index            { items: [doc], skip: [ids], queue: [ids], listing: { src: pageToken }, listedAt,
//                           runAt, error, writes: { day, n } } — one write per run
//   docs:file:<fid>       the file's bytes, metadata { name, type, size }
// A doc = { id, thread, src, subject, from, date (ISO), day (local), period: { from, to } | null,
//           files: [{ fid, name, type, size }], links: [{ label, url, note }], text }
// The first fill (all past emails) runs in steps; it stops for the day after DAY_WRITES writes and goes on
// the next day, so the rest of the app always has KV writes left.

import { localDate } from "./dashboard.js";

const SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
const AUTH_KEY = "gmail:auth";
const STATE_PREFIX = "gmail:state:";
const INDEX_KEY = "docs:index";
const FILE_PREFIX = "docs:file:";
const GMAIL = "https://gmail.googleapis.com/gmail/v1/users/me";
const FILE_MAX = 10 * 1024 * 1024;
const TEXT_MAX = 1500;
const DAY_WRITES = 300;          // docs' own KV writes per day (files + index)
const LIST_EVERY = 50 * 60e3;    // look for new emails at most this often (the button always looks)
export const DOCS_CRON = "7 * * * *";

export const SOURCES = [
  { src: "wolt", from: "info@wolt.com", q: 'from:info@wolt.com subject:"payout report"', subject: /payout report/i },
  { src: "glovo", from: "no-reply@glovoapp.com", q: 'from:no-reply@glovoapp.com subject:"invoicing report"', subject: /invoicing report/i },
  { src: "bolt", from: "info@bolt.eu", q: 'from:info@bolt.eu "Bolt Food"', subject: /bolt\s*food/i, subject2: /ანგარიშ|report|statement/i },
];

const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: JSON_HEADERS });
const redirect = (to) => new Response(null, { status: 302, headers: { Location: to, "Cache-Control": "no-store" } });

// ── small helpers ────────────────────────────────────────────────────────────
const b64urlToBytes = (s) => {
  const b = atob(String(s || "").replace(/-/g, "+").replace(/_/g, "/"));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
};
const b64urlText = (s) => new TextDecoder().decode(b64urlToBytes(s));
const randomHex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((x) => x.toString(16).padStart(2, "0")).join("");
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
export const decodeEntities = (s) => String(s || "")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, e) => ENT[e.toLowerCase()] ?? m);
export function htmlToText(html) {
  return decodeEntities(String(html || "")
    .replace(/<(head|style|script|title)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/(p|div|tr|li|h\d|table)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .replace(/[ \t\r\f\v]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
}
const cleanName = (s) => String(s || "").replace(/[\u0000-\u001f\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
const EXT_TYPE = { pdf: "application/pdf", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel", csv: "text/csv", zip: "application/zip", txt: "text/plain" };
const TYPE_EXT = Object.fromEntries(Object.entries(EXT_TYPE).map(([e, t]) => [t, e]));
const extOf = (name) => (String(name).match(/\.([a-z0-9]{2,5})$/i)?.[1] || "").toLowerCase();

// dd/mm/yyyy - dd/mm/yyyy (also with dots) → { from, to } as YYYY-MM-DD
export function findPeriod(s) {
  const m = String(s || "").match(/(\d{1,2})[./](\d{1,2})[./](\d{4})\s*[-–—]\s*(\d{1,2})[./](\d{1,2})[./](\d{4})/);
  if (!m) return null;
  const d = (dd, mm, yy) => `${yy}-${String(mm).padStart(2, "0")}-${String(dd).padStart(2, "0")}`;
  return { from: d(m[1], m[2], m[3]), to: d(m[4], m[5], m[6]) };
}

// which source an email belongs to (or null): official sender + report subject, never Re:/Fwd:
export function classify(fromHeader, subject) {
  const email = (String(fromHeader || "").match(/<([^>]+)>/)?.[1] || String(fromHeader || "")).trim().toLowerCase();
  const subj = String(subject || "");
  if (/^\s*(re|fwd?|fw)\s*:/i.test(subj)) return null;
  const s = SOURCES.find((x) => x.from === email);
  if (!s || !s.subject.test(subj) || (s.subject2 && !s.subject2.test(subj))) return null;
  return s.src;
}

// Gmail's payload tree → { html, text, files: [{ name, type, attachmentId | data }] }
export function walkPayload(payload) {
  const out = { html: "", text: "", files: [] };
  const visit = (p) => {
    if (!p) return;
    const headers = Object.fromEntries((p.headers || []).map((h) => [String(h.name).toLowerCase(), String(h.value || "")]));
    const type = String(p.mimeType || "").toLowerCase();
    const disp = headers["content-disposition"] || "";
    if (p.filename) {
      const inlineImage = type.startsWith("image/") && (headers["content-id"] || /^\s*inline/i.test(disp));
      if (!inlineImage) out.files.push({ name: p.filename, type, attachmentId: p.body?.attachmentId || "", data: p.body?.data || "", size: p.body?.size || 0 });
    } else if (type === "text/html" && p.body?.data && !out.html) out.html = b64urlText(p.body.data);
    else if (type === "text/plain" && p.body?.data && !out.text) out.text = b64urlText(p.body.data);
    (p.parts || []).forEach(visit);
  };
  visit(payload);
  return out;
}

// the download links in Bolt's email: [{ label, url, kind: "xlsx" | "pdf" | "csv" | "doc" }]
export function downloadLinks(html) {
  const out = [];
  const re = /<a\b[^>]*\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  let m;
  while ((m = re.exec(String(html || "")))) {
    const url = decodeEntities(m[2]).trim();
    const label = htmlToText(m[3]).replace(/\s+/g, " ").trim();
    if (!/^https:\/\//i.test(url) || !label) continue;
    const kind = /\bxlsx\b/i.test(label) ? "xlsx" : /\bcsv\b/i.test(label) ? "csv" : /\bpdf\b/i.test(label) ? "pdf"
      : /საფასურის დოკუმენტ|invoice|fee document|გადმოწერ|download/i.test(label) ? "doc" : "";
    if (kind && !out.some((x) => x.url === url)) out.push({ label: label.slice(0, 120), url, kind });
  }
  return out;
}

// ── Google OAuth ─────────────────────────────────────────────────────────────
const redirectUri = (origin) => origin + "/api/gmail/callback";
const configured = (env) => !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);

async function gmailConnect(env, url) {
  if (!configured(env)) return redirect("/dashboard/?gmail=not_configured#documents");
  const state = randomHex(16);
  await env.STORE.put(STATE_PREFIX + state, "1", { expirationTtl: 600 });
  const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: redirectUri(url.origin), response_type: "code",
    scope: SCOPE, access_type: "offline", prompt: "consent", include_granted_scopes: "false", state });
  return redirect("https://accounts.google.com/o/oauth2/v2/auth?" + q);
}

export async function handleGmailCallback(request, env) {
  const url = new URL(request.url);
  const back = (code) => redirect(`/dashboard/?gmail=${code}#documents`);
  if (!env.STORE || !configured(env)) return back("not_configured");
  const state = url.searchParams.get("state") || "";
  if (!/^[a-f0-9]{32}$/.test(state) || !(await env.STORE.get(STATE_PREFIX + state))) return back("expired");
  await env.STORE.delete(STATE_PREFIX + state);
  if (url.searchParams.get("error")) return back("denied");
  const code = url.searchParams.get("code");
  if (!code) return back("denied");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri(url.origin), grant_type: "authorization_code" }) });
  const tok = await r.json().catch(() => ({}));
  if (!r.ok || !tok.access_token) return back("token_failed");
  if (!String(tok.scope || "").split(" ").includes(SCOPE)) return back("no_scope"); // the Gmail box was left unticked
  if (!tok.refresh_token) return back("no_refresh");
  const prof = await fetch(GMAIL + "/profile", { headers: { Authorization: "Bearer " + tok.access_token } });
  const email = prof.ok ? String((await prof.json().catch(() => ({}))).emailAddress || "") : "";
  await env.STORE.put(AUTH_KEY, JSON.stringify({ refresh: tok.refresh_token, email, at: new Date().toISOString() }));
  tokenCache = { refresh: tok.refresh_token, access: tok.access_token, exp: Date.now() + (Number(tok.expires_in) || 3600) * 1000 - 60e3 };
  return back("ok");
}

async function gmailDisconnect(env) {
  const auth = await env.STORE.get(AUTH_KEY, "json");
  if (auth?.refresh) await fetch("https://oauth2.googleapis.com/revoke?token=" + encodeURIComponent(auth.refresh), { method: "POST" }).catch(() => {});
  await env.STORE.delete(AUTH_KEY);
  tokenCache = null;
  return json({ ok: true });
}

// one access token per Worker instance (refreshing costs a call, not a KV write)
let tokenCache = null;
class GmailError extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }

async function accessToken(env, auth, ctx) {
  if (tokenCache && tokenCache.refresh === auth.refresh && tokenCache.exp > Date.now()) return tokenCache.access;
  ctx.calls++;
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: auth.refresh, grant_type: "refresh_token" }) });
  const tok = await r.json().catch(() => ({}));
  if (!r.ok || !tok.access_token) {
    if (tok.error === "invalid_grant") { // revoked, or the password changed: the CEO has to connect again
      await env.STORE.put(AUTH_KEY, JSON.stringify({ ...auth, broken: true }));
      throw new GmailError("reconnect");
    }
    throw new GmailError("google_" + (tok.error || r.status));
  }
  tokenCache = { refresh: auth.refresh, access: tok.access_token, exp: Date.now() + (Number(tok.expires_in) || 3600) * 1000 - 60e3 };
  return tokenCache.access;
}

async function gmailGet(env, auth, ctx, path) {
  const token = await accessToken(env, auth, ctx);
  ctx.calls++;
  const r = await fetch(GMAIL + path, { headers: { Authorization: "Bearer " + token } });
  if (r.status === 401) { tokenCache = null; throw new GmailError("google_401", 401); }
  if (!r.ok) throw new GmailError(r.status === 404 ? "gone" : "gmail_" + r.status, r.status);
  return r.json();
}

// ── the index ────────────────────────────────────────────────────────────────
async function loadIndex(env) {
  const v = await env.STORE.get(INDEX_KEY, "json");
  return { items: [], skip: [], queue: [], listing: {}, listedAt: 0, runAt: "", error: "", writes: { day: "", n: 0 }, ...(v || {}) };
}
function writesLeft(env, idx) {
  const day = localDate(env);
  if (idx.writes.day !== day) idx.writes = { day, n: 0 };
  return DAY_WRITES - idx.writes.n;
}

// One step of syncing: look for new emails (now and then, or when asked), then read queued ones while the
// call budget lasts. Returns { pending, added, capped, error }.
export async function syncDocs(env, { budget = 40, force = false } = {}) {
  const auth = await env.STORE.get(AUTH_KEY, "json");
  if (!auth?.refresh) return { error: "not_connected", pending: 0, added: 0 };
  if (auth.broken) return { error: "reconnect", pending: 0, added: 0 };
  if (!configured(env)) return { error: "not_configured", pending: 0, added: 0 };
  const idx = await loadIndex(env);
  const ctx = { calls: 0 };
  const known = new Set([...idx.items.map((d) => d.id), ...idx.skip, ...idx.queue]);
  let added = 0, error = "";
  try {
    // 1. look for emails we don't have yet (all history the first time, a few days back after that)
    const listing = Object.keys(idx.listing).length > 0;
    if (force || listing || Date.now() - idx.listedAt > LIST_EVERY) {
      // idx.listing[src] = { q, page } while that source is being listed (a page token only works with the
      // same query), null when it is done; all null → the listing is over
      for (const s of SOURCES) {
        let st = listing ? idx.listing[s.src] : undefined;
        if (st === null) continue;
        if (!st) {
          const newest = idx.items.filter((d) => d.src === s.src).reduce((m, d) => (d.date > m ? d.date : m), "");
          st = { q: s.q + (newest ? ` after:${Math.floor(Date.parse(newest) / 1000) - 3 * 86400}` : ""), page: "" };
        }
        let done = false;
        while (ctx.calls < budget / 2) {
          const r = await gmailGet(env, auth, ctx, `/messages?maxResults=500&q=${encodeURIComponent(st.q)}${st.page ? "&pageToken=" + encodeURIComponent(st.page) : ""}`);
          for (const m of r.messages || []) if (!known.has(m.id)) { known.add(m.id); idx.queue.push(m.id); }
          st.page = r.nextPageToken || "";
          if (!st.page) { done = true; break; }
        }
        idx.listing[s.src] = done ? null : st;
      }
      if (Object.values(idx.listing).every((p) => p === null)) { idx.listing = {}; idx.listedAt = Date.now(); }
    }
    // 2. read queued emails, newest first (Gmail lists newest first)
    while (idx.queue.length && ctx.calls <= budget - 8) { // a Bolt email can take ~7 calls
      if (writesLeft(env, idx) < 6) break;
      const id = idx.queue[0];
      let msg;
      try { msg = await gmailGet(env, auth, ctx, `/messages/${id}?format=full`); }
      catch (e) { if (e.code === "gone" || e.status === 400) { idx.queue.shift(); continue; } throw e; } // deleted / unreadable: skip
      const h = Object.fromEntries((msg.payload?.headers || []).map((x) => [String(x.name).toLowerCase(), String(x.value || "")]));
      const src = classify(h.from, h.subject);
      if (!src) { idx.skip.push(id); idx.queue.shift(); continue; }
      const body = walkPayload(msg.payload);
      const text = (body.text || htmlToText(body.html)).replace(/\s+/g, " ").trim();
      const date = new Date(Number(msg.internalDate) || Date.parse(h.date) || Date.now()).toISOString();
      const doc = { id, thread: msg.threadId || id, src, subject: h.subject.slice(0, 300), from: h.from.slice(0, 200), date,
        day: localDate(env, new Date(Date.parse(date) + Number(env.TZ_OFFSET ?? 4) * 3600e3)),
        period: findPeriod(h.subject) || findPeriod(text), files: [], links: [], text: text.slice(0, TEXT_MAX) };
      // attachments
      for (const f of body.files) {
        let bytes;
        if (f.data) bytes = b64urlToBytes(f.data);
        else if (f.attachmentId) {
          if (f.size > FILE_MAX) { doc.links.push({ label: f.name, url: "", note: "too_big" }); continue; }
          let a;
          try { a = await gmailGet(env, auth, ctx, `/messages/${id}/attachments/${f.attachmentId}`); }
          catch (e) { if (e.code !== "gone") throw e; doc.links.push({ label: f.name, url: "", note: "failed" }); continue; }
          bytes = b64urlToBytes(a.data);
        } else continue;
        doc.files.push(await saveFile(env, idx, bytes, cleanName(f.name) || "file", f.type));
      }
      // Bolt: download the XLSX / PDF links (CSV is the same data as XLSX: kept as a link)
      for (const l of src === "bolt" ? downloadLinks(body.html) : []) {
        if (l.kind === "csv" || ctx.calls > budget - 2) { doc.links.push({ label: l.label, url: l.url, note: l.kind === "csv" ? "" : "later" }); continue; }
        const got = await download(l, ctx, doc.day);
        if (got.bytes) doc.files.push(await saveFile(env, idx, got.bytes, got.name, got.type, l.label));
        else doc.links.push({ label: l.label, url: l.url, note: got.note });
      }
      idx.items.push(doc);
      idx.queue.shift();
      added++;
    }
  } catch (e) {
    error = e instanceof GmailError ? e.code : String(e.message || e);
    if (!(e instanceof GmailError)) console.error("docs sync failed:", e?.stack || e);
  }
  const capped = idx.queue.length > 0 && writesLeft(env, idx) < 6;
  idx.runAt = new Date().toISOString();
  idx.error = error;
  idx.writes.n++;
  idx.items.sort((a, b) => b.date.localeCompare(a.date));
  await env.STORE.put(INDEX_KEY, JSON.stringify(idx));
  return { pending: idx.queue.length + (Object.keys(idx.listing).length ? 1 : 0), added, capped, error };
}

async function saveFile(env, idx, bytes, name, type, label = "") {
  const fid = randomHex(16);
  let ext = extOf(name);
  type = String(type || "").split(";")[0].trim().toLowerCase();
  if ((!type || type === "application/octet-stream") && EXT_TYPE[ext]) type = EXT_TYPE[ext];
  if (!ext && TYPE_EXT[type]) name = `${name}.${(ext = TYPE_EXT[type])}`;
  const meta = { name: cleanName(name) || "file", type: type || "application/octet-stream", size: bytes.byteLength };
  await env.STORE.put(FILE_PREFIX + fid, bytes, { metadata: meta });
  idx.writes.n++;
  return { fid, ...meta, ...(label ? { label } : {}) };
}

// follow a Bolt link; a page instead of a file means a login (or an expired link) is needed
async function download(link, ctx, day) {
  ctx.calls += 2; // the link usually redirects once
  try {
    const r = await fetch(link.url, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0 (Focacceria dashboard)" } });
    if (!r.ok) return { note: r.status === 403 || r.status === 404 || r.status === 410 ? "expired" : "failed" };
    const type = String(r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (type === "text/html") return { note: "login" };
    if (Number(r.headers.get("content-length") || 0) > FILE_MAX) return { note: "too_big" };
    const buf = new Uint8Array(await r.arrayBuffer());
    if (!buf.byteLength) return { note: "failed" };
    if (buf.byteLength > FILE_MAX) return { note: "too_big" };
    const cd = r.headers.get("content-disposition") || "";
    let name = "";
    const star = cd.match(/filename\*\s*=\s*UTF-8''([^;]+)/i);
    if (star) { try { name = decodeURIComponent(star[1].trim().replace(/^"|"$/g, "")); } catch { name = ""; } }
    if (!name) name = cd.match(/filename\s*=\s*"?([^";]+)"?/i)?.[1] || "";
    if (!name) { const last = decodeURIComponent(new URL(r.url || link.url).pathname.split("/").pop() || ""); if (extOf(last)) name = last; }
    const ext = link.kind === "xlsx" || link.kind === "pdf" ? link.kind : TYPE_EXT[type] || "";
    if (!name) name = `Bolt Food ${day}${ext ? "." + ext : ""}`;
    return { bytes: buf, name, type: type || EXT_TYPE[ext] || "" };
  } catch { return { note: "failed" }; }
}

// ── the cron trigger (its own, once an hour) ─────────────────────────────────
export async function scheduledDocs(env) {
  const auth = await env.STORE.get(AUTH_KEY, "json");
  if (!auth?.refresh || auth.broken) return;
  await syncDocs(env, { budget: 40 });
}

// ── requests ─────────────────────────────────────────────────────────────────
// path = the part after /api/dash/, e.g. "docs", "docs/sync", "gmail/connect"
export async function handleDocs(request, env, path) {
  const url = new URL(request.url);
  if (path === "gmail/connect") return gmailConnect(env, url);
  if (path === "gmail/disconnect") return request.method === "POST" ? gmailDisconnect(env) : json({ error: "Method not allowed" }, 405);
  if (path === "docs/sync") {
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
    return json(await syncDocs(env, { budget: 40, force: url.searchParams.get("force") === "1" }));
  }
  if (path === "docs/file") return docFile(env, url);
  if (path === "docs/body") return docBody(env, url);
  if (path === "docs") return json(await docList(env, url));
  return json({ error: "Not found" }, 404);
}

export function filterDocs(items, { src = "", q = "", from = "", to = "" } = {}) {
  const words = String(q).toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((d) => (!src || d.src === src) && (!from || d.day >= from) && (!to || d.day <= to) && (!words.length || words.every((w) =>
    [d.subject, d.from, d.text, ...d.files.map((f) => f.name), ...d.links.map((l) => l.label)].join(" ").toLowerCase().includes(w))));
}

async function docList(env, url) {
  const [auth, idx] = await Promise.all([env.STORE.get(AUTH_KEY, "json"), loadIndex(env)]);
  const day = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || "") ? v : "");
  const p = { src: SOURCES.some((s) => s.src === url.searchParams.get("src")) ? url.searchParams.get("src") : "",
    q: String(url.searchParams.get("q") || "").slice(0, 100), from: day(url.searchParams.get("from")), to: day(url.searchParams.get("to")) };
  const inRange = filterDocs(idx.items, { ...p, src: "" });
  const counts = { all: inRange.length };
  for (const s of SOURCES) counts[s.src] = inRange.filter((d) => d.src === s.src).length;
  const items = filterDocs(idx.items, p).map(({ text, ...d }) => ({ ...d, snippet: text.slice(0, 160) }));
  return {
    configured: configured(env), connected: !!auth?.refresh, broken: !!auth?.broken, email: auth?.email || "",
    sync: { runAt: idx.runAt, error: idx.error, pending: idx.queue.length + (Object.keys(idx.listing).length ? 1 : 0),
      capped: idx.queue.length > 0 && idx.writes.day === localDate(env) && DAY_WRITES - idx.writes.n < 6, total: idx.items.length },
    counts, items,
  };
}

async function docFile(env, url) {
  const fid = String(url.searchParams.get("fid") || "");
  if (!/^[a-f0-9]{32}$/.test(fid)) return json({ error: "bad id" }, 400);
  const r = await env.STORE.getWithMetadata(FILE_PREFIX + fid, "arrayBuffer");
  if (!r || !r.value) return json({ error: "not found" }, 404);
  const meta = r.metadata || {};
  const name = cleanName(meta.name) || "file";
  const type = meta.type || "application/octet-stream";
  const inline = url.searchParams.get("dl") !== "1" && type === "application/pdf";
  const ascii = name.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  return new Response(r.value, { headers: {
    "Content-Type": type, "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`,
  } });
}

// the email's own content, read from Gmail when the CEO opens it; the saved text if it is gone
async function docBody(env, url) {
  const id = String(url.searchParams.get("id") || "");
  if (!/^[a-zA-Z0-9]{1,64}$/.test(id)) return json({ error: "bad id" }, 400);
  const [auth, idx] = await Promise.all([env.STORE.get(AUTH_KEY, "json"), loadIndex(env)]);
  const doc = idx.items.find((d) => d.id === id);
  if (!doc) return json({ error: "not found" }, 404);
  if (!auth?.refresh || auth.broken || !configured(env)) return json({ html: "", text: doc.text, gone: false, offline: true });
  try {
    const msg = await gmailGet(env, auth, { calls: 0 }, `/messages/${id}?format=full`);
    const body = walkPayload(msg.payload);
    const html = String(body.html || "").replace(/<script[\s\S]*?<\/script>/gi, "");
    return json({ html, text: body.text || (html ? "" : doc.text) });
  } catch (e) {
    return json({ html: "", text: doc.text, gone: e.code === "gone", offline: e.code !== "gone" });
  }
}
