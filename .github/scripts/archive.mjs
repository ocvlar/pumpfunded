// Daily: adds people on pump.fun's payout leaderboards who aren't in the archive yet.
// Run from the site root with ARCHIVE_PW set. Reads and writes the encrypted files in data/enc/ (see vault.mjs).
import { openVault } from "./vault.mjs";

const API = process.env.PF_API || "https://frontend-api-v3.pump.fun";
const GAP = Number(process.env.PF_GAP || 2100);      // at most one request every 2 s
const MAX = Number(process.env.PF_MAX || 150);       // new people per run; the rest wait for the next run
const START = "2026-08-25";                          // first payout from pump.fun's payout wallet
const H = { accept: "application/json", "content-type": "application/json", "user-agent": "okhttp/4.12.0", origin: "https://pump.fun", referer: "https://pump.fun/", "x-pump-platform": "android", "x-pump-source": "APP" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let last = 0;
async function call(path, body) {
  for (let t = 0; t < 3; t++) {
    await sleep(Math.max(0, last + GAP * (1 + 4 * t) - Date.now()));
    last = Date.now();
    try {
      const r = await fetch(API + path, { headers: H, signal: AbortSignal.timeout(30000), ...(body ? { method: "POST", body: JSON.stringify(body) } : {}) });
      if (r.ok) return await r.json();
      console.warn(`${r.status} ${path}`);
    } catch (e) { console.warn(`${e.message} ${path}`); }
  }
  throw new Error("failed: " + path);
}

const V = await openVault(process.env.ARCHIVE_PW);
const file = (m) => `archive-${m}`;
const index = JSON.parse((await V.read("archive")).replace(/^window\.FOLDERS=/, "").replace(/;\s*$/, ""));
const months = {};
for (const { m } of index.months) if (V.has(file(m))) {
  const t = await V.read(file(m));
  months[m] = JSON.parse(t.slice(t.indexOf("]=") + 2).replace(/;\s*$/, ""));
}
// row: [wallet, name, x handle, first paid, 1 = "by" that date, paid that month, partner, other wallets, date added by this job]
const known = new Map(), byX = new Map();
for (const rows of Object.values(months)) for (const r of rows) {
  for (const w of [r[0], ...(r[7] || [])]) known.set(w, r);
  if (r[2]) byX.set(r[2].toLowerCase(), r);
}
if (known.size < 1000) throw new Error(`archive has only ${known.size} people; not touching it`);

// 1. Top 500 for each period.
const board = new Map(), paid30 = new Map();
for (const period of ["1d", "1w", "1m", "all"]) {
  let n = 0;
  for (let page = 0; page < 3; page++) {
    const { entries } = await call(`/payouts/leaderboard?pageSize=200&page=${page}${period === "all" ? "" : "&period=" + period}`);
    if (!Array.isArray(entries)) throw new Error(`leaderboard ${period}: unexpected reply`);
    n += entries.length;
    for (const e of entries) {
      if (!e.walletAddress || !e.username) continue;
      board.set(e.userId || e.walletAddress, e);
      if (period === "1m") for (const w of [e.walletAddress, ...(e.wallets || [])]) paid30.set(w, e.totalPaidUsdc || 0);
    }
    if (entries.length < 200) break;
  }
  if (n < 100) throw new Error(`leaderboard ${period}: only ${n} rows; keeping old data`);
}

// 2. Anyone whose wallets aren't in the archive.
const unknown = [...board.values()].filter((e) => ![e.walletAddress, ...(e.wallets || [])].some((w) => known.has(w)));
const todo = unknown.slice(0, MAX);

const handles = new Map();
for (let i = 0; i < todo.length; i += 100) {
  for (const u of await call("/users/batch", { addresses: todo.slice(i, i + 100).map((e) => e.walletAddress) })) handles.set(u.address, u.x_username);
}

// 3. Real first payout date, from each person's own payout history.
const today = new Date().toISOString().slice(0, 10), added = [], linked = [];
for (const e of todo) {
  // Same X handle as someone already here: a wallet switch, not a new person.
  const x = handles.get(e.walletAddress) || "", same = x && byX.get(x.toLowerCase());
  if (same) {
    same[7] = [...new Set([...(same[7] || []), e.walletAddress, ...(e.wallets || [])])].filter((w) => w !== same[0]);
    same[1] = e.username; same[2] = x;
    linked.push(`${e.username} @${x}`);
    continue;
  }
  let h;
  try { h = await call(`/users/${e.walletAddress}/callout-rounds?limit=100`); } catch { continue; } // tried again next run
  const rounds = (h.rounds || []).map((r) => [r.roundDate.slice(0, 10), (r.paidV1Usd || 0) + (r.paidV2Usd || 0)]);
  const paid = rounds.filter((r) => r[1] > 0).sort((a, b) => (a[0] < b[0] ? -1 : 1));
  let d = paid.length ? paid[0][0] : (e.lastPaidAt || today).slice(0, 10);
  let by = +(!paid.length || (rounds.length >= 100 && d === rounds.map((r) => r[0]).sort()[0]));
  if (d < START) { d = START; by = 1; }
  const m = d.slice(0, 7);
  const sum = paid.filter((r) => r[0].startsWith(m) && r[0] >= START).reduce((s, r) => s + r[1], 0);
  const r = [e.walletAddress, e.username, x, d, by, Math.round(sum), 0, [], today];
  (months[m] ||= []).push(r);
  if (x) byX.set(x.toLowerCase(), r);
  added.push({ u: e.username, x: handles.get(e.walletAddress) || "", d, by });
}

// 4. This month's people: keep "paid that month" current. The 30-day figure only covers
//    this month for someone first paid this month.
const now = today.slice(0, 7);
for (const r of months[now] || []) r[5] = Math.max(r[5], ...[r[0], ...(r[7] || [])].map((w) => Math.round(paid30.get(w) || 0)));

for (const [m, rows] of Object.entries(months)) {
  rows.sort((a, b) => b[5] - a[5]);
  await V.write(file(m), `(window.ARCHIVE=window.ARCHIVE||{})["${m}"]=${JSON.stringify(rows)};\n`);
}
const all = [...new Set([...index.months.map((f) => f.m), ...Object.keys(months)])].sort().reverse();
index.asof = new Date().toISOString();
const since = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);   // "new" = first paid in the last 7 days
index.months = all.map((m) => {
  const r = months[m] || [];
  return { m, n: r.length, named: r.filter((x) => x[1]).length, paid: r.reduce((s, x) => s + x[5], 0), fresh: r.filter((x) => x[3] >= since).length };
});
await V.write("archive", "window.FOLDERS=" + JSON.stringify(index) + ";\n");
// The NEW folder: everyone first paid in the last 7 days, newest first.
const week = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10);
const recent = Object.values(months).flat().filter((r) => r[3] >= week).sort((a, b) => (a[3] < b[3] ? 1 : a[3] > b[3] ? -1 : b[5] - a[5]));
await V.write("archive-new", "window.NEWEST=" + JSON.stringify({ asof: index.asof, since: week, rows: recent }) + ";\n");

console.log(`${board.size} on the boards, ${unknown.length} not in the archive, ${added.length} added, ${linked.length} linked to an existing person${unknown.length > todo.length ? `, ${unknown.length - todo.length} left for the next run` : ""}`);
for (const a of added.sort((a, b) => (a.d < b.d ? 1 : -1))) console.log(`  ${a.by ? "by " : "   "}${a.d}  ${a.u}${a.x ? " @" + a.x : ""}`);
for (const l of linked) console.log(`  linked  ${l}`);
