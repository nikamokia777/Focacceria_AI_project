/* Salaries from the bank (salaries.js on the server) → employees and fixed-cost lines. Pure functions, window.Salaries.

   A month's salary = all „ხელფასი“ transfers made in that month (usually two: around the 12th and the 28th).
   An employee is linked to a fixed-cost line by employee.line = the category's id. A line with linked employees uses
   their real salaries instead of the typed amount:
     a finished month   what the bank paid in it; nothing paid → the typed amount stays
     the current month  per active employee the bigger of "paid so far" and "last month", marked as an estimate
                        while not all of it is paid; an inactive employee counts only with what was paid */
(() => {
  const cleanIban = s => String(s || "").replace(/\s+/g, "").toUpperCase().replace(/^(GE\d{2}[A-Z]{2}\d{16})[A-Z]{3}$/, "$1");
  const cleanPid = s => String(s || "").replace(/\s+/g, "");
  const r2 = x => Math.round(x * 100) / 100;
  const isSame = (e, p) => (!!p.pid && cleanPid(e.pid) === p.pid) || p.ibans.includes(cleanIban(e.iban));

  // who is who: { byEmp: { <employee id>: [tx] }, byLine: { <category id>: [employee] }, found: [person], ignored: [person] }
  // Each transfer belongs to one employee only (the first in the list), so a person typed twice isn't counted twice.
  function link(staff, people) {
    const emps = (staff && staff.employees) || [], skip = new Set((staff && staff.ignored) || []);
    const out = { byEmp: {}, byLine: {}, found: [], ignored: [] };
    for (const e of emps) {
      out.byEmp[e.id] = [];
      if (e.line) (out.byLine[e.line] = out.byLine[e.line] || []).push(e);
    }
    for (const p of people || []) {
      const e = emps.find(x => isSame(x, p));
      if (e) out.byEmp[e.id].push(...p.tx.filter(x => !e.from || x[1] >= e.from));
      else (ids(p).some(k => skip.has(k)) ? out.ignored : out.found).push(p);
    }
    for (const k of Object.keys(out.byEmp)) out.byEmp[k].sort((a, b) => b[1].localeCompare(a[1]));
    return out;
  }
  const ids = p => [p.pid, ...p.ibans].filter(Boolean);
  const inMonth = (tx, ym) => (tx || []).filter(x => x[1].slice(0, 7) === ym);
  const sum = tx => r2(tx.reduce((a, x) => a + x[2], 0));
  const prevMonth = ym => { const [y, m] = ym.split("-").map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; };

  // a line's cost in a month, or null when the typed amount is to be used
  function line(links, lineId, ym, now) {
    const emps = (links && links.byLine[lineId]) || [];
    if (!emps.length) return null;
    let paid = 0, amount = 0;
    for (const e of emps) {
      const tx = links.byEmp[e.id], got = sum(inMonth(tx, ym));
      paid += got;
      amount += ym === now && e.active !== false ? Math.max(got, sum(inMonth(tx, prevMonth(ym)))) : got;
    }
    paid = r2(paid); amount = r2(amount);
    return amount ? { amount, paid, est: amount > paid } : null;
  }

  // a new employee from a person in the bank; switched off when the last salary is over two months old
  function employee(p, id, today) {
    const age = (Date.parse(today + "T00:00:00Z") - Date.parse(p.last + "T00:00:00Z")) / 864e5;
    return { id, name: p.name, role: "", pay: "month", rate: 0, pid: p.pid, iban: p.ibans[0] || "", from: "", active: age <= 62, line: "" };
  }

  globalThis.Salaries = { link, line, employee, ids, inMonth, sum, prevMonth, cleanIban };
})();
