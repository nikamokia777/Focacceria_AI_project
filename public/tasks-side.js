/* tasks-side.js — the short tasks list that opens from the right edge on every page
   (main page, Dashboard, PriceCheck). The full list is the Dashboard's „დავალებები“ tab; both use
   the same saved data (dash:data:tasks).

   TasksSide.show(on, { lang, href })  after login / on log out; also call it again when the language changes
   TasksSide.use({ load, save })       the Dashboard gives its own loading and saving, so its tabs and this list share one copy
   TasksSide.draw()                    the Dashboard calls it after its own task changes */
(function () {
"use strict";

const STR = {
  ka: {
    title: "დავალებები", daily: "ყოველდღიური", overall: "ზოგადი", full: "სრული სია", add: "დამატება",
    ph: "დღიური დავალება", need: "ჩაწერეთ დავალება", none: "დავალებები ჯერ არ არის", none_open: "ღია დავალება არ არის",
    check: "შესამოწმებელი", late: "ვადა გასულია", open: "დავალებების გახსნა", close: "დავალებების დახურვა", left: "დარჩენილია",
    loading: "იტვირთება…", load_err: "დავალებები ვერ ჩაიტვირთა", save_err: "ვერ შეინახა", retry: "თავიდან",
  },
  en: {
    title: "Tasks", daily: "Daily", overall: "Overall", full: "Full list", add: "Add",
    ph: "New daily task", need: "Write the task first", none: "No tasks yet", none_open: "No open tasks",
    check: "Needs to check", late: "Overdue", open: "Open tasks", close: "Close tasks", left: "left",
    loading: "Loading…", load_err: "Couldn't load the tasks", save_err: "Couldn't save", retry: "Try again",
  },
};

const CSS = `
:root { --tks-w: 0px; }
body.tks-push { --tks-w: 320px; padding-right: 320px; }
.tks, .tks * { box-sizing: border-box; }
.tks { --w: min(320px, calc(100vw - 44px)); font-size: 14px; line-height: 1.45; color: #1d1d1b; }
.tks button, .tks input { font: inherit; color: inherit; }
.tks button { cursor: pointer; }
.tks [hidden] { display: none !important; }
.tks-handle {
  position: fixed; right: 0; top: 50%; transform: translateY(-50%); z-index: 36; width: 32px; padding: 12px 0;
  display: flex; flex-direction: column; align-items: center; gap: 8px; background: #fff;
  border: 1px solid #d6d2ca; border-right: 0; border-radius: 10px 0 0 10px; box-shadow: -2px 2px 10px rgba(0,0,0,.08); transition: right .2s ease-out;
}
.tks-handle:hover { background: #f6f5f2; }
.tks-handle:focus-visible, .tks-panel button:focus-visible, .tks-panel a:focus-visible { outline: 2px solid #1f78b4; outline-offset: 1px; }
.tks-handle svg { display: block; }
.tks-arrow { transition: transform .2s ease-out; }
.tks.open .tks-arrow { transform: rotate(180deg); }
.tks.open .tks-handle { right: var(--w); }
.tks-n { min-width: 20px; padding: 0 5px; border-radius: 10px; background: #b3261e; color: #fff; font-size: 12px; font-weight: 600; line-height: 20px; text-align: center; }
.tks-n.ok { background: #2e7d4f; }
.tks-panel {
  position: fixed; right: 0; top: 0; bottom: 0; z-index: 35; width: var(--w); background: #fff; border-left: 1px solid #d6d2ca;
  display: flex; flex-direction: column; transform: translateX(100%); visibility: hidden; transition: transform .2s ease-out, visibility .2s;
}
.tks.open .tks-panel { transform: none; visibility: visible; }
.tks-back { display: none; }
.tks-head { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 12px 10px 12px 16px; border-bottom: 1px solid #e7e4de; }
.tks-head h2 { margin: 0; font-size: 16px; font-weight: 700; }
.tks-head a { margin-left: auto; color: #1f78b4; font-size: 13px; text-decoration: none; padding: 4px 6px; }
.tks-head a:hover { text-decoration: underline; }
.tks-x { border: 0; background: none; width: 32px; height: 32px; border-radius: 8px; color: #57544e; }
.tks-x:hover { background: #f6f5f2; }
.tks-body { flex: 1; overflow-y: auto; overscroll-behavior: contain; }
.tks-sec { display: flex; justify-content: space-between; padding: 14px 16px 6px; font-weight: 600; }
.tks-sec span + span { color: #6f6b63; font-weight: 400; font-variant-numeric: tabular-nums; }
.tks-bar { height: 5px; margin: 0 16px 6px; border-radius: 3px; background: #e7e4de; overflow: hidden; }
.tks-bar i { display: block; height: 100%; background: #2e7d4f; }
.tks-list { list-style: none; margin: 0; padding: 0; }
.tks-list label { display: flex; gap: 10px; align-items: flex-start; padding: 9px 16px; border-bottom: 1px solid #efede8; cursor: pointer; }
.tks-list label:hover { background: #faf9f7; }
.tks-list input { flex: none; width: 18px; height: 18px; margin: 1px 0 0; accent-color: #2e7d4f; cursor: pointer; }
.tks-t { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.tks-t small { display: block; color: #6f6b63; font-size: 12px; }
.tks-list .done .tks-t { text-decoration: line-through; color: #6f6b63; }
.tks-due { flex: none; font-size: 12px; line-height: 20px; color: #6f6b63; font-variant-numeric: tabular-nums; }
.tks-due.late { color: #b3261e; font-weight: 600; }
.tks-check { display: inline-block; padding: 0 7px; border-radius: 999px; background: #fbf1dc; color: #8a5700; font-size: 12px; font-weight: 600; }
.tks-empty { padding: 10px 16px 14px; color: #6f6b63; }
.tks-err { padding: 10px 16px; background: #fbe9e7; color: #b3261e; font-size: 13px; }
.tks-err button { border: 0; background: none; color: inherit; text-decoration: underline; padding: 0 4px; }
.tks-add { padding: 12px 16px; border-top: 1px solid #e7e4de; background: #faf9f7; }
.tks-add div { display: flex; gap: 8px; }
.tks-add input { flex: 1; min-width: 0; height: 38px; padding: 0 10px; border: 1px solid #d6d2ca; border-radius: 8px; background: #fff; }
.tks-add input:focus { outline: 2px solid #e8f1f8; border-color: #1f78b4; }
.tks-add button { width: 42px; height: 38px; border: 0; border-radius: 8px; background: #1f78b4; color: #fff; font-size: 20px; line-height: 1; }
.tks-add .tks-need { margin: 6px 0 0; color: #b3261e; font-size: 13px; }
@media (max-width: 999px) {
  .tks-handle { width: 28px; }
  .tks.open .tks-panel { box-shadow: -8px 0 30px rgba(0,0,0,.16); }
}
@media (max-width: 700px) {
  .tks-add input { font-size: 16px; }
  .tks.open .tks-back { display: block; position: fixed; inset: 0; z-index: 34; background: rgba(28,28,28,.35); }
}
@media (prefers-reduced-motion: reduce) { .tks-handle, .tks-panel, .tks-arrow { transition: none; } }
@media print { .tks { display: none; } body.tks-push { padding-right: 0; } }
`;

const KEY = "tasks_side_open", FRESH_MS = 30000, REFRESH_MS = 120000;
const wide = window.matchMedia("(min-width: 1000px)"); // there the page moves aside; on smaller screens the list covers it
const pad = x => String(x).padStart(2, "0");
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const remember = v => { try { localStorage.setItem(KEY, v ? "1" : ""); } catch (_) {} };
const remembered = () => { try { return localStorage.getItem(KEY) === "1"; } catch (_) { return false; } };

// What the short list shows: every daily task, and the overall tasks that are still open
// (plus the ones ticked here just now, so a wrong tick can be taken back).
function shortList(data, today, justDone = new Set()) {
  const daily = ((data && data.daily) || []).map(x => ({ id: x.id, title: x.title, sub: x.assignee || "", done: !!(x.done && x.done[today]) }));
  const overall = ((data && data.overall) || []).filter(x => !x.done || justDone.has(x.id))
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"))
    .map(x => ({ id: x.id, title: x.title, sub: x.assignee || "", done: !!x.done, due: x.due || "", late: !x.done && !!x.due && x.due < today, check: x.label === "check" }));
  return { daily, overall, doneToday: daily.filter(x => x.done).length, left: [...daily, ...overall].filter(x => !x.done).length };
}

// ── loading and saving when the page has none of its own (PriceCheck) ──
const own = (() => {
  let data = null, at = 0, loadedAt = "", timer = null, edits = 0, busy = 0;
  const put = keepalive => fetch("/api/dash/data/tasks", {
    method: "PUT", credentials: "same-origin", keepalive, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ value: data, loadedAt }),
  });
  window.addEventListener("pagehide", () => { if (timer) { clearTimeout(timer); timer = null; put(true).catch(() => {}); } });
  return {
    forget() { data = null; at = 0; },
    async load() {
      if (data && (timer || busy || Date.now() - at < FRESH_MS)) return data;
      const before = edits;
      const r = await fetch("/api/dash/data/tasks", { credentials: "same-origin" });
      if (!r.ok) throw Object.assign(new Error("HTTP " + r.status), { status: r.status });
      const b = await r.json();
      if (data && edits !== before) return data; // changed here meanwhile: ours is newer
      data = b.value || { daily: [], overall: [] }; at = Date.now(); loadedAt = b.at || "";
      return data;
    },
    save() {
      edits++; at = Date.now();
      clearTimeout(timer);
      timer = setTimeout(async () => {
        timer = null; busy++;
        try { const r = await put(false); if (!r.ok) throw new Error("HTTP " + r.status); fail(""); }
        catch (_) { at = 0; fail("save_err"); }
        busy--;
      }, 400);
    },
  };
})();

let io = own, lang = "ka", href = "/dashboard/#tasks", shown = false, open = false, data = null, error = "", last = "";
let root = null, queue = Promise.resolve(), interval = null;
const justDone = new Set();
const s = k => STR[lang][k];
const q = sel => root.querySelector(sel);

function fail(code) { if (error !== code) { error = code; draw(); } }

function build() {
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  root = document.createElement("div"); root.className = "tks"; root.hidden = true;
  root.innerHTML = `
    <div class="tks-back"></div>
    <button type="button" class="tks-handle" aria-controls="tksPanel">
      <svg class="tks-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2 4.5 1.3 1.3L5.8 3M2 12.5l1.3 1.3 2.5-2.8M9 5h7M9 13h7"/></svg>
      <span class="tks-n" hidden></span>
    </button>
    <aside class="tks-panel" id="tksPanel">
      <div class="tks-head"><h2></h2><a></a><button type="button" class="tks-x">✕</button></div>
      <div class="tks-body"></div>
      <form class="tks-add"><div><input type="text" maxlength="200" autocomplete="off"><button type="submit">+</button></div><p class="tks-need" hidden></p></form>
    </aside>`;
  document.body.append(root);
  q(".tks-handle").addEventListener("click", () => setOpen(!open));
  q(".tks-x").addEventListener("click", () => { setOpen(false); q(".tks-handle").focus(); });
  q(".tks-back").addEventListener("click", () => setOpen(false));
  q(".tks-panel").addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); q(".tks-handle").focus(); } });
  q(".tks-head a").addEventListener("click", () => { if (!wide.matches) setOpen(false); });
  q(".tks-body").addEventListener("change", e => {
    const { kind, id } = e.target.dataset, on = e.target.checked, today = todayISO();
    if (!id) return;
    if (kind === "overall" && on) justDone.add(id);
    change(d => {
      const x = d[kind].find(v => v.id === id); if (!x) return;
      if (kind === "daily") { x.done = x.done || {}; if (on) x.done[today] = true; else delete x.done[today]; }
      else { x.done = on; x.doneAt = on ? today : null; }
    });
  });
  q(".tks-body").addEventListener("click", e => { if (e.target.closest(".tks-retry")) { own.forget(); error = ""; refresh(); } });
  q(".tks-add input").addEventListener("input", () => { q(".tks-need").hidden = true; });
  q(".tks-add").addEventListener("submit", e => {
    e.preventDefault();
    const inp = q(".tks-add input"), title = inp.value.trim();
    if (!title) { q(".tks-need").hidden = false; inp.focus(); return; }
    if (!data) return; // not loaded yet: keep what was typed
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    inp.value = "";
    change(d => { if (!d.daily.some(x => x.id === id)) d.daily.push({ id, title, assignee: "", done: {} }); });
  });
  wide.addEventListener("change", layout);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
}

// fn must give the same result when it runs twice: first on the copy on screen, then on the newest saved one
function change(fn) {
  fn(data); draw();
  queue = queue.then(async () => {
    const d = await io.load();
    if (d !== data) { fn(d); data = d; } else fn(data);
    io.save(); draw();
  }).catch(() => fail("save_err"));
}

function refresh() {
  if (!shown || document.hidden) return;
  queue = queue.then(async () => { data = await io.load(); if (error === "load_err") error = ""; draw(); })
    .catch(e => { if (e && (e.status === 401 || e.message === "unauthorized")) return; if (!data) fail("load_err"); });
}

function layout() {
  root.classList.toggle("open", open);
  document.body.classList.toggle("tks-push", shown && open && wide.matches);
  const b = q(".tks-handle");
  b.setAttribute("aria-expanded", String(open));
  b.title = s(open ? "close" : "open");
}
function setOpen(v) {
  open = v; remember(v);
  if (!v) justDone.clear();
  layout(); draw();
  if (v) refresh();
}

function rows(list, kind) {
  return `<ul class="tks-list">${list.map(x => `<li><label class="${x.done ? "done" : ""}"><input type="checkbox" data-kind="${kind}" data-id="${esc(x.id)}" ${x.done ? "checked" : ""}>
    <span class="tks-t">${x.check ? `<span class="tks-check">${esc(s("check"))}</span> ` : ""}${esc(x.title)}${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</span>
    ${x.due ? `<span class="tks-due ${x.late ? "late" : ""}" ${x.late ? `title="${esc(s("late"))}"` : ""}>${x.late ? "! " : ""}${esc(x.due.slice(8, 10) + "." + x.due.slice(5, 7))}</span>` : ""}</label></li>`).join("")}</ul>`;
}

function draw() {
  if (!root || !shown) return;
  const v = shortList(data, todayISO(), justDone);
  const n = q(".tks-n");
  n.hidden = !data; n.textContent = v.left ? (v.left > 99 ? "99+" : v.left) : "✓"; n.classList.toggle("ok", !v.left);
  q(".tks-handle").setAttribute("aria-label", s(open ? "close" : "open") + (data ? ` — ${s("left")}: ${v.left}` : ""));
  q("h2").textContent = s("title");
  const a = q(".tks-head a"); a.textContent = s("full") + " →"; a.href = href;
  q(".tks-x").setAttribute("aria-label", s("close"));
  q(".tks-panel").setAttribute("aria-label", s("title"));
  const inp = q(".tks-add input"); inp.placeholder = s("ph"); inp.setAttribute("aria-label", s("ph"));
  q(".tks-add button").setAttribute("aria-label", s("add"));
  q(".tks-need").textContent = s("need");
  const pct = v.daily.length ? Math.round(v.doneToday / v.daily.length * 100) : 0;
  const html = (error ? `<div class="tks-err" role="alert">${esc(s(error))} <button type="button" class="tks-retry">${esc(s("retry"))}</button></div>` : "") +
    (!data ? (error ? "" : `<div class="tks-empty">${esc(s("loading"))}</div>`) : `
    <div class="tks-sec"><span>${esc(s("daily"))}</span><span>${v.doneToday} / ${v.daily.length}</span></div>
    ${v.daily.length ? `<div class="tks-bar"><i style="width:${pct}%"></i></div>${rows(v.daily, "daily")}` : `<div class="tks-empty">${esc(s("none"))}</div>`}
    <div class="tks-sec"><span>${esc(s("overall"))}</span><span>${v.overall.filter(x => !x.done).length || ""}</span></div>
    ${v.overall.length ? rows(v.overall, "overall") : `<div class="tks-empty">${esc(s("none_open"))}</div>`}`);
  if (html === last) return;
  last = html;
  const f = document.activeElement, id = f && root.contains(f) && f.dataset ? f.dataset.id : "";
  q(".tks-body").innerHTML = html;
  if (id) { const c = [...root.querySelectorAll(".tks-list input")].find(x => x.dataset.id === id); if (c) c.focus({ preventScroll: true }); }
}

function show(on, opts = {}) {
  if (!root) { if (!on) return; build(); }
  if (opts.lang) lang = STR[opts.lang] ? opts.lang : "ka";
  if (opts.href) href = opts.href;
  const first = on && !shown;
  shown = !!on; root.hidden = !shown;
  if (!shown) { data = null; error = ""; last = ""; justDone.clear(); own.forget(); clearInterval(interval); interval = null; layout(); return; }
  if (first) {
    open = remembered() && wide.matches; // on a phone it covers the page, so it never opens by itself
    interval = setInterval(refresh, REFRESH_MS);
    refresh();
  }
  layout(); draw();
}

window.TasksSide = { show, draw, use(adapter) { io = adapter; }, shortList };
})();
