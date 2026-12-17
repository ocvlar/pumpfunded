// Daily refresh of data/payroll.js from pump.fun's public payout leaderboard.
// Keeps fields the leaderboard doesn't have (X handle, call record, since-launch)
// from the current payroll.js, matched by wallet, then username.
import { readFileSync, writeFileSync } from "node:fs";

const FILE = "data/payroll.js";
const API = "https://frontend-api-v3.pump.fun/payouts/leaderboard";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36";
const KEEP = ["x", "ra", "rn", "h2", "up", "hold", "pk"];

const prev = JSON.parse(readFileSync(FILE, "utf8").replace(/^window\.PAYROLL = /, "").replace(/;\s*$/, ""));
const byWallet = new Map(), byName = new Map();
for (const p of prev.people) { if (p.w) byWallet.set(p.w, p); byName.set(p.u, p); }

const round = (n) => (typeof n === "number" ? Math.round(n * 100) / 100 : n == null ? null : Math.round(Number(n) * 100) / 100);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let t = 0; t < 4; t++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA, accept: "application/json" } });
      if (r.ok) return await r.json();
      console.warn(`${r.status} ${url}`);
    } catch (e) { console.warn(`${e.message} ${url}`); }
    await sleep(2000 * (t + 1));
  }
  throw new Error(`failed: ${url}`);
}

const merged = new Map(), meta = {};
for (const period of ["1d", "1w", "1m"]) {
  for (let page = 0; page < 20; page++) {
    const r = await get(`${API}?period=${period}&page=${page}`);
    meta[period] = r;
    const entries = r.entries || [];
    for (const e of entries) {
      const k = e.userId ? "id:" + e.userId : "name:" + e.username;
      if (!merged.has(k)) merged.set(k, { e, paid: {}, n: {}, last: {} });
      const m = merged.get(k);
      m.paid[period] = e.totalPaidUsdc; m.n[period] = e.payoutCount; m.last[period] = e.lastPaidAt;
    }
    if (entries.length < 50) break;
  }
}

// X handles for accounts not seen before: x.com/i/user/<id> redirects to the handle.
async function handle(id) {
  try {
    const r = await fetch(`https://x.com/i/user/${id}`, { headers: { "user-agent": UA }, redirect: "follow" });
    const m = r.url.match(/x\.com\/([^/?#]+)/);
    return m && !["i", "home", "login"].includes(m[1]) ? m[1] : null;
  } catch { return null; }
}

const people = [];
let fresh = 0;
for (const { e, paid, n, last } of merged.values()) {
  const old = (e.walletAddress && byWallet.get(e.walletAddress)) || byName.get(e.username) || {};
  const p = {
    u: e.username, x: null, v: !!e.isVerified, w: e.walletAddress || null,
    d: round(paid["1d"]), wk: round(paid["1w"]), m: round(paid["1m"]),
    n: n["1m"] ?? null, last: last["1m"] || last["1w"] || last["1d"] || null
  };
  for (const f of KEEP) if (old[f] !== undefined) p[f] = old[f];
  if (!p.x && e.twitterId && !old.u && fresh < 150) { fresh++; p.x = await handle(e.twitterId); }
  if (p.m || p.wk || p.d) people.push(p);
}
people.sort((a, b) => (b.m || 0) - (a.m || 0));

if (people.length < 100) throw new Error(`only ${people.length} recipients; keeping old data`);

const sum = (p) => (meta[p] ? (meta[p].windowPaidV1Usdc || 0) + (meta[p].windowPaidV2Usdc || 0) : null);
const out = {
  collectedAt: new Date().toISOString(),
  sourceGeneratedAt: meta["1m"]?.generatedAt || null,
  totals: {
    "1d": { paid: round(sum("1d")), earners: meta["1d"]?.totalEarners ?? null },
    "1w": { paid: round(sum("1w")), earners: meta["1w"]?.totalEarners ?? null },
    "1m": { paid: round(sum("1m")), earners: meta["1m"]?.totalEarners ?? null },
    ...(prev.totals?.all ? { all: prev.totals.all } : {})
  },
  people
};
writeFileSync(FILE, "window.PAYROLL = " + JSON.stringify(out) + ";\n");
console.log(`${people.length} recipients, 30d $${Math.round(out.totals["1m"].paid).toLocaleString("en-US")}, ${fresh} new handles looked up`);

// FOMO: FomoRadar's 30-day board (trading profit; FOMO publishes no creator payouts).
try {
  const html = await (await fetch("https://fomoradar.io/leaderboard/30d", { headers: { "user-agent": UA } })).text();
  const amt = (t) => {
    const m = t.replace(/&#43;/g, "+").replace(/[−–]/g, "-").match(/([+-]?)\$([\d.,]+)([KMB]?)/);
    if (!m) return null;
    return (m[1] === "-" ? -1 : 1) * parseFloat(m[2].replace(/,/g, "")) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[3]] || 1);
  };
  const rows = [];
  for (const tr of html.split("<tr>").slice(1)) {
    const r = tr.match(/class="num rank">(\d+)</), h = tr.match(/href="\/traders\/([^"]+)"/);
    const cells = [...tr.matchAll(/<td class="num[^"]*">([^<]*)</g)].map((c) => c[1]);
    if (r && h && cells.length > 1) rows.push({ r: +r[1], h: decodeURIComponent(h[1]), pnl: amt(cells[1]) });
  }
  if (rows.length < 20) throw new Error(`only ${rows.length} FOMO rows`);
  const snap = (html.match(/Snapshot:\s*(\d{1,2} \w{3} \d{4})/) || [])[1] || null;
  writeFileSync("data/fomo.js", "window.FOMO = " + JSON.stringify({ asof: new Date().toISOString(), snap, rows }) + ";\n");
  console.log(`FOMO: ${rows.length} traders`);
} catch (e) { console.warn("FOMO skipped: " + e.message); }
// New data each day: bump the version on the data script links so browsers fetch it.
try {
  const v = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const html = readFileSync("index.html", "utf8");
  writeFileSync("index.html", html.replace(/(src="data\/\w+\.js)(\?v=[^"]*)?"/g, `$1?v=${v}"`));
} catch (e) { console.warn("version bump skipped: " + e.message); }
process.exit(0);
