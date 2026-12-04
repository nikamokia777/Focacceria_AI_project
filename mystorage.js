// mystorage.js — MyStorage: our own count of the warehouse (PriceCheck → საწყობი → MyStorage).
//
// Syrve only learns about goods late (market purchases typed in later, waybills confirmed later,
// semi-finished goods only when sold), so MyStorage keeps its own number per Syrve storage item:
//
//   MyStorage = what was counted at the start (the first Excel stocktake)
//             + waybills approved in Telegram since then (bot: photo / number → Approve)
//             − what Syrve's sales took out by recipe (TRANSACTIONS „SESSION_WRITEOFF“)
//             − Syrve write-off acts (TRANSACTIONS „WRITEOFF“: spoiled, expired, marketing, founders…)
//             ± hand edits on the website (each kept with its time, old and new amount)
//
// From Syrve it takes only sales and write-offs; arrivals come from Telegram. Syrve's own incoming
// invoices, reconciliations and production don't change it.
//
// Times are day boundaries: a stocktake counted "before opening" on D starts at D 00:00, one counted
// "after closing" on D at D+1 00:00, so Syrve's day totals fit it exactly. Approvals and edits carry
// their own restaurant-time stamp ("YYYY-MM-DDTHH:MM").
//
// Later stocktakes don't change MyStorage: each one lists where the counted amount differs from Syrve
// and from MyStorage (at the count time), separately. "Confirm" moves a line to History; MyStorage is
// corrected by hand (the „= counted“ button is such a hand edit).
//
// A waybill line belongs to a storage item through the item's linked PriceCheck products (the links
// agreed for the old „საწყობი RS“ column, see stockrs.js) and is converted to the item's unit there.
//
// KV keys:
//   my:state   { t0: "YYYY-MM-DD" (start boundary) | "", base: { itemId: counted }, edits: { itemId: [[at, delta, from, to, note]] } }
//   my:wb      { items: { token: { n, seller, tin, at, lines: [[name, code, unitId, qty, sum]] } } }  approved waybills
//              (the bot's log keeps only its last 600 records, so they are copied here for good)
//   my:takes   [{ id, at, day, mode, b, file, first, rows: [[itemId, name, unit, counted, syrve, my]], miss, done: { "s:<id>" | "m:<id>": at } }]
//   dash:cache:myout1:<from>:<to>  Syrve sales / write-offs per item and day

import { withSyrve, xmlRecords, nowLocal, localDate, cached } from "./dashboard.js";
import { loadLog } from "./store.js";
import { matcher, convert, famOf, prodsOf, rsUnitLabel, FACTOR_KEY } from "./stockrs.js";
import { normalizeWaybillNumber } from "./rsge.js";

const STATE_KEY = "my:state";
const WB_KEY = "my:wb";
const TAKES_KEY = "my:takes";
const MAX_TAKES = 24;
const MAX_EDITS = 200; // per item
const UNIT_IDS = { "ცალი": "1", "კგ": "2", "გრ": "3", "ლ": "4", "ტ": "5" };

const num = (v) => Number(String(v ?? "").replace(",", ".")) || 0;
const r3 = (n) => Math.round(n * 1000) / 1000;
const eq = (a, b) => Math.abs(a - b) < 0.0005;
export const addDays = (day, n) => new Date(Date.parse(day + "T00:00:00Z") + n * 86400000).toISOString().slice(0, 10);
export const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "") && !isNaN(Date.parse(v));
const nowStamp = (env) => nowLocal(env).toISOString().slice(0, 16);
const toLocal = (env, iso) => {
  const t = Date.parse(iso || "");
  return isNaN(t) ? nowStamp(env) : new Date(t + Number(env.TZ_OFFSET ?? 4) * 3600000).toISOString().slice(0, 16);
};
// Syrve OLAP days come as "2026-11-18…" or "18.11.2026…"
const isoDay = (s) => {
  s = String(s || "");
  const ru = s.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  return ru ? `${ru[3]}-${ru[2]}-${ru[1]}` : s.slice(0, 10);
};

// ── stored data ──────────────────────────────────────────────────────────────

export async function loadState(env) {
  const s = (await env.STORE.get(STATE_KEY, "json")) || {};
  return { t0: s.t0 || "", base: s.base || {}, edits: s.edits || {} };
}
const saveState = (env, s) => env.STORE.put(STATE_KEY, JSON.stringify(s));
export async function loadTakes(env) {
  const t = await env.STORE.get(TAKES_KEY, "json");
  return Array.isArray(t) ? t : [];
}
const saveTakes = (env, t) => env.STORE.put(TAKES_KEY, JSON.stringify(t.slice(0, MAX_TAKES)));

// Copies new approvals from the bot's log; a waybill no longer approved there is dropped.
export async function syncApproved(env) {
  const saved = (await env.STORE.get(WB_KEY, "json")) || {};
  const items = { ...(saved.items || {}) };
  let changed = false;
  for (const r of await loadLog(env)) {
    if (r.kind !== "waybill" || !r.token) continue;
    if (r.status === "approved") {
      if (items[r.token]) continue;
      items[r.token] = {
        n: normalizeWaybillNumber(r.number) || String(r.number || ""), seller: r.seller || "", tin: r.sellerTin || "",
        at: toLocal(env, r.decidedAt || r.createdAt),
        lines: (r.rows || []).map((x) => [String(x.n || ""), String(x.c || ""), UNIT_IDS[String(x.u || "").trim()] || "", num(x.q), Math.round(num(x.p) * num(x.q) * 100) / 100]),
      };
      changed = true;
    } else if (items[r.token]) { delete items[r.token]; changed = true; }
  }
  if (changed) await env.STORE.put(WB_KEY, JSON.stringify({ items }));
  return items;
}

// ── approved waybill lines → storage items ───────────────────────────────────

// items: [{ id, unit }] → { per: Map(itemId → [line]), unmatched: [line] }
// line: { token, n, seller, at, name, code, qty, unit, sum, amt (item unit) | null, how }
export function assignWaybills(items, cfg, products, factors, wbs) {
  const pById = new Map(products.map((p) => [p.id, p]));
  const linked = [];
  for (const it of items) for (const pid of prodsOf(it.id, cfg.items?.[it.id])) {
    const p = pById.get(Number(pid));
    if (p) linked.push({ p, item: it });
  }
  const find = matcher(linked);
  const per = new Map(), unmatched = [];
  for (const [token, wb] of Object.entries(wbs)) {
    for (const [name, code, unitId, qty, sum] of wb.lines) {
      const line = { token, n: wb.n, seller: wb.seller, at: wb.at, name, code, qty, unit: rsUnitLabel(unitId) || "", sum, amt: null, how: null };
      const hit = linked.length ? find({ code, name }, wb.tin, wb.seller) : null;
      if (!hit) { unmatched.push(line); continue; }
      const c = convert({ unitId, qty }, hit.p, famOf(hit.item.unit), factors);
      line.amt = c.amt === null ? null : r3(c.amt);
      line.how = c.how;
      line.pid = hit.p.id;
      if (!per.has(hit.item.id)) per.set(hit.item.id, []);
      per.get(hit.item.id).push(line);
    }
  }
  for (const list of per.values()) list.sort((a, b) => a.at.localeCompare(b.at));
  unmatched.sort((a, b) => b.at.localeCompare(a.at));
  return { per, unmatched };
}

// ── Syrve: sales and write-offs per item and day ─────────────────────────────

// [from, to] inclusive → { by: { itemId: { day: [sales, writeoffs] } } }
async function olapOut(env, from, to) {
  return withSyrve(env, async (get, post) => {
    const stores = new Set();
    try { for (const s of xmlRecords(await get("/corporation/stores"), "corporateItemDto")) if (s.name) stores.add(s.name); } catch (_) {}
    const r = await post("/v2/reports/olap", {
      reportType: "TRANSACTIONS", buildSummary: false,
      groupByRowFields: ["Account.Name", "Product.Id", "TransactionType", "DateTime.Typed"], aggregateFields: ["Amount"],
      filters: {
        "DateTime.Typed": { filterType: "DateRange", periodType: "CUSTOM", from, to: addDays(to, 1), includeLow: true, includeHigh: false },
        TransactionType: { filterType: "IncludeValues", values: ["SESSION_WRITEOFF", "WRITEOFF"] },
      },
    });
    const by = {};
    for (const row of r.data || []) {
      // the store side (the store's account) carries what goes out: Amount < 0
      if (!(stores.size ? stores.has(row["Account.Name"]) : num(row.Amount) < 0)) continue;
      const id = String(row["Product.Id"] || "").toLowerCase();
      const day = isoDay(row["DateTime.Typed"]);
      if (!id || !day) continue;
      const x = ((by[id] ||= {})[day] ||= [0, 0]);
      x[row.TransactionType === "WRITEOFF" ? 1 : 0] -= num(row.Amount);
    }
    return { by };
  });
}

// Finished days are reused for 30 minutes (a write-off act can be typed in later), today for a minute.
export async function rangeOut(env, from, to, fresh = false) {
  const today = localDate(env);
  if (to > today) to = today;
  const by = {};
  if (!from || from > to) return { by };
  const merge = (part) => { for (const [id, days] of Object.entries(part.by)) Object.assign((by[id] ||= {}), days); };
  const yesterday = addDays(today, -1);
  if (from <= yesterday) merge(await cached(env, `myout1:${from}:${to < yesterday ? to : yesterday}`, 1800, fresh, () => olapOut(env, from, to < yesterday ? to : yesterday)));
  if (to === today) merge(await cached(env, `myout1:${today}:${today}`, 60, fresh, () => olapOut(env, today, today)));
  return { by };
}

// ── one item's amount ────────────────────────────────────────────────────────

// MyStorage of one item at boundary B (exclusive; "9999-12-31" = now).
export function itemAt(id, state, lines, outDays, B = "9999-12-31") {
  const t0 = state.t0, from = t0 + "T00:00", lim = B + "T00:00";
  let inQ = 0, warn = 0, lastIn = null;
  for (const l of lines) {
    if (l.at < from || l.at >= lim) continue;
    if (l.amt === null) { warn++; continue; }
    inQ += l.amt;
    lastIn = { at: l.at, amt: l.amt, n: l.n };
  }
  let sale = 0, wo = 0;
  for (const [d, [s, w]] of Object.entries(outDays || {})) if (d >= t0 && d < B) { sale += s; wo += w; }
  const edits = (state.edits[id] || []).filter((e) => e[0] >= from && e[0] < lim);
  const edit = edits.reduce((a, e) => a + e[1], 0);
  const base = state.base[id];
  const tracked = base !== undefined || edits.length > 0;
  const raw = (base || 0) + inQ - sale - wo + edit;
  return { tracked, my: tracked ? r3(raw) : null, raw, base: base ?? null, in: r3(inQ), sale: r3(sale), wo: r3(wo), edit: r3(edit), warn, lastIn };
}

// Everything the Storage list needs: { info, byId: { itemId: itemAt(...) } }
export async function buildMy(env, { items, cfg, products, fresh = false }) {
  const [state, wbs, factors] = await Promise.all([loadState(env), syncApproved(env), env.STORE.get(FACTOR_KEY, "json")]);
  const { per, unmatched } = assignWaybills(items, cfg, products, factors || {}, wbs);
  const info = { t0: state.t0, unmatched: unmatched.filter((l) => !state.t0 || l.at >= state.t0 + "T00:00").length, error: "" };
  const byId = {};
  if (!state.t0) return { info, byId };
  let out = { by: {} };
  try { out = await rangeOut(env, state.t0, localDate(env), fresh); } catch (e) { info.error = String(e.message || e).slice(0, 200); }
  for (const it of items) byId[it.id] = itemAt(it.id, state, per.get(it.id) || [], out.by[it.id], "9999-12-31");
  info.tracked = Object.values(byId).filter((x) => x.tracked).length;
  return { info, byId };
}

// ── hand edits ───────────────────────────────────────────────────────────────

// delta on top of the computed amount; from / to = MyStorage before and after (for History)
export async function addEdit(env, id, delta, from, to, note = "") {
  const state = await loadState(env);
  if (!state.t0) throw new Error("no_start");
  const t0Stamp = state.t0 + "T00:00";
  const now = nowStamp(env);
  const list = state.edits[id] || [];
  list.push([now < t0Stamp ? t0Stamp : now, r3(delta), from === null ? null : r3(from), r3(to), String(note).slice(0, 80)]);
  state.edits[id] = list.slice(-MAX_EDITS);
  await saveState(env, state);
}

// ── stocktakes ───────────────────────────────────────────────────────────────

const normName = (s) => String(s || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// body: { day, mode: "open" | "close", file, rows: [{ id?, name?, counted }] }
// syrveAt(B) → { products: [[id, name, unit, group]], bal: { id: { store: amount } } } at boundary B
// ctx: { items, cfg, products } (for the waybill lines)
export async function importTake(env, body, syrveAt, ctx) {
  const today = localDate(env);
  const day = String(body.day || "");
  if (!isDay(day) || day > today) throw new Error("bad_day");
  const mode = body.mode === "close" ? "close" : "open";
  const B = mode === "close" ? addDays(day, 1) : day;
  const state = await loadState(env);
  if (state.t0 && B < state.t0) throw new Error("before_start");

  const syrve = await syrveAt(B);
  const byId = new Map(), byName = new Map();
  for (const p of syrve.products) { byId.set(p[0], p); if (!byName.has(normName(p[1]))) byName.set(normName(p[1]), p); }
  const counted = new Map(), miss = [];
  for (const r of Array.isArray(body.rows) ? body.rows.slice(0, 3000) : []) {
    const raw = String(r.counted ?? "").trim();
    if (raw === "") continue; // not counted
    const v = Number(raw.replace(",", "."));
    const p = byId.get(String(r.id || "").trim().toLowerCase()) || byName.get(normName(r.name));
    if (!p || !Number.isFinite(v)) { miss.push(String(r.name || r.id || "").slice(0, 80)); continue; }
    counted.set(p[0], r3(v));
  }
  if (!counted.size) throw new Error("no_rows");

  const first = !state.t0;
  let myAt = () => null;
  if (!first) {
    const [wbs, factors] = await Promise.all([syncApproved(env), env.STORE.get(FACTOR_KEY, "json")]);
    const { per } = assignWaybills(ctx.items, ctx.cfg, ctx.products, factors || {}, wbs);
    const out = await rangeOut(env, state.t0, addDays(B, -1));
    myAt = (id) => itemAt(id, state, per.get(id) || [], out.by[id], B).my;
  }
  const rows = [];
  for (const [id, c] of counted) {
    const p = byId.get(id);
    const s = r3(Object.values(syrve.bal[id] || {}).reduce((a, b) => a + b, 0));
    rows.push([id, p[1], p[2], c, s, myAt(id)]);
  }
  rows.sort((a, b) => a[1].localeCompare(b[1]));
  const take = { id: crypto.randomUUID().slice(0, 8), at: nowStamp(env), day, mode, b: B, file: String(body.file || "").slice(0, 120), first, rows, miss: miss.slice(0, 100), done: {} };
  if (first) await saveState(env, { t0: B, base: Object.fromEntries(counted), edits: {} });
  const takes = await loadTakes(env);
  takes.unshift(take);
  await saveTakes(env, takes);
  return take;
}

// The mismatch lines of a stocktake: side "s" = against Syrve, "m" = against MyStorage.
export function takeLines(take) {
  const out = [];
  for (const [id, name, unit, counted, syrve, my] of take.rows) {
    if (!eq(counted, syrve)) out.push({ side: "s", id, name, unit, counted, other: syrve, diff: r3(counted - syrve), done: take.done[`s:${id}`] || "" });
    if (my !== null && my !== undefined && !eq(counted, my)) out.push({ side: "m", id, name, unit, counted, other: my, diff: r3(counted - my), done: take.done[`m:${id}`] || "" });
  }
  return out;
}

// body: { action: "confirm", take, side, ids } | { action: "fix", take, id } | { action: "delete", take }
// fix = MyStorage gets the counted amount (a hand edit of counted − MyStorage at the count time).
export async function takeAction(env, body, currentMy) {
  const takes = await loadTakes(env);
  const take = takes.find((t) => t.id === body.take);
  if (!take) throw new Error("not_found");
  const stamp = nowStamp(env);
  if (body.action === "confirm") {
    const side = body.side === "m" ? "m" : "s";
    for (const id of Array.isArray(body.ids) ? body.ids : []) {
      if (take.rows.some((r) => r[0] === id)) take.done[`${side}:${id}`] = stamp;
    }
  } else if (body.action === "fix") {
    const row = take.rows.find((r) => r[0] === body.id);
    if (!row || row[5] === null || row[5] === undefined) throw new Error("not_found");
    const delta = r3(row[3] - row[5]);
    const now = await currentMy(row[0]);
    if (delta) await addEdit(env, row[0], delta, now, now === null ? delta : now + delta, `= ${take.day}`);
    take.done[`m:${row[0]}`] = stamp;
  } else if (body.action === "delete") {
    // only the newest one; deleting the first stocktake takes MyStorage back to "not started"
    if (takes[0].id !== take.id) throw new Error("not_latest");
    takes.shift();
    if (take.first) await saveState(env, { t0: "", base: {}, edits: {} });
    await saveTakes(env, takes);
    return;
  } else throw new Error("bad_action");
  await saveTakes(env, takes);
}

// ── the MyStorage tab: stocktakes, History, waybill lines nobody links ───────

export async function myOverview(env, ctx) {
  const [state, takes, wbs, factors] = await Promise.all([loadState(env), loadTakes(env), syncApproved(env), env.STORE.get(FACTOR_KEY, "json")]);
  const { unmatched } = assignWaybills(ctx.items, ctx.cfg, ctx.products, factors || {}, wbs);
  const names = new Map(ctx.items.map((it) => [it.id, [it.name, it.unit]]));
  const edits = [];
  for (const [id, list] of Object.entries(state.edits)) {
    for (const [at, delta, from, to, note] of list) edits.push({ id, name: names.get(id)?.[0] || id, unit: names.get(id)?.[1] || "", at, delta, from, to, note });
  }
  edits.sort((a, b) => b.at.localeCompare(a.at));
  return {
    t0: state.t0, today: localDate(env),
    takes: takes.map((t) => ({ id: t.id, at: t.at, day: t.day, mode: t.mode, file: t.file, first: t.first, count: t.rows.length, miss: t.miss, lines: takeLines(t) })),
    edits: edits.slice(0, 300),
    unmatched: unmatched.filter((l) => !state.t0 || l.at >= state.t0 + "T00:00").slice(0, 100),
  };
}

// One item's movements in [from, to] (days, inclusive), oldest first, with the amount before and after.
export async function myItem(env, id, from, to, ctx) {
  const [state, wbs, factors] = await Promise.all([loadState(env), syncApproved(env), env.STORE.get(FACTOR_KEY, "json")]);
  const it = ctx.items.find((x) => x.id === id);
  if (!it) throw new Error("not_found");
  const today = localDate(env);
  const { per } = assignWaybills(ctx.items, ctx.cfg, ctx.products, factors || {}, wbs);
  const lines = per.get(id) || [];
  const res = { id, name: it.name, unit: it.unit, t0: state.t0, from, to, moves: [], prods: prodsOf(id, ctx.cfg.items?.[id]).map(Number) };
  if (!state.t0) { res.waiting = lines.slice(-30); return res; }
  if (from < state.t0) from = state.t0;
  if (to > today) to = today;
  res.from = from; res.to = to;
  const out = await rangeOut(env, state.t0, today);
  const days = out.by[id] || {};
  const moves = [];
  if (state.base[id] !== undefined) moves.push({ at: state.t0 + "T00:00", kind: "start", qty: state.base[id] });
  for (const l of lines) if (l.at >= state.t0 + "T00:00") moves.push({ at: l.at, kind: "in", qty: l.amt, n: l.n, seller: l.seller, name: l.name, code: l.code, raw: l.qty, rawUnit: l.unit, how: l.how, sum: l.sum });
  for (const [d, [s, w]] of Object.entries(days)) {
    if (d < state.t0) continue;
    // exact: the running balance adds unrounded day totals (as the list does) and rounds once
    if (Math.abs(s) > 1e-9) moves.push({ at: d + "T23:59", kind: "sale", qty: -r3(s), exact: -s });
    if (Math.abs(w) > 1e-9) moves.push({ at: d + "T23:58", kind: "wo", qty: -r3(w), exact: -w });
  }
  for (const [at, delta, f, t, note] of state.edits[id] || []) if (at >= state.t0 + "T00:00") moves.push({ at, kind: "edit", qty: delta, from: f, to: t, note });
  moves.sort((a, b) => a.at.localeCompare(b.at));
  let run = 0;
  for (const m of moves) {
    m.before = r3(run);
    if (m.qty !== null) run += m.exact ?? m.qty;
    m.after = r3(run);
    delete m.exact;
  }
  res.moves = moves.filter((m) => m.at.slice(0, 10) >= from && m.at.slice(0, 10) <= to);
  return res;
}
