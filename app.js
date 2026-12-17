(function () {
  "use strict";

  const P = window.PAYROLL || { people: [], totals: {} };

  // ---------- helpers ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const usd = (n) => (n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US"));
  const usdShort = (n) => {
    if (n == null) return "—";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + "M";
    if (n >= 1e4) return "$" + Math.round(n / 1e3) + "K";
    return usd(n);
  };
  const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  };
  const norm = (s) =>
    String(s || "")
      .trim()
      .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "")
      .replace(/^https?:\/\/(www\.)?pump\.fun\/profile\//i, "")
      .replace(/[/?#].*$/, "")
      .replace(/^@/, "")
      .toLowerCase();
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- data ----------
  const people = P.people.map((p, i) => ({ ...p, u: p.u || p.x || (p.w ? p.w.slice(0, 6) : "unknown"), rank: i + 1, dn: p.up == null ? null : 100 - p.up }));
  const byKey = new Map();
  people.forEach((p) => {
    byKey.set(p.u.toLowerCase(), p);
    if (p.x) byKey.set(p.x.toLowerCase(), p);
  });
  const slug = (p) => p.x || p.u;
  const who = (p) => (p.x ? "@" + p.x : p.u);
  const dataDate = fmtDate(P.sourceGeneratedAt || P.collectedAt);
  const totalEarners = P.totals?.["1m"]?.earners;

  // ---------- index figures ----------
  document.getElementById("updated").textContent = dataDate;
  const t = P.totals?.["1m"] || {};
  if (t.paid) document.getElementById("fig-paid").textContent = usdShort(t.paid);
  if (t.earners) document.getElementById("fig-earners").textContent = t.earners.toLocaleString("en-US");
  const measured = people.filter((p) => p.dn != null);
  if (measured.length) {
    document.getElementById("fig-alltime").textContent = usdShort(measured.reduce((a, p) => a + (p.ra || 0), 0));
    document.getElementById("fig-alltime-l").textContent = `Since launch, top ${measured.length} callers`;
    document.getElementById("fig-down").textContent = Math.round(measured.reduce((a, p) => a + p.dn, 0) / measured.length) + "%";
  }
  document.getElementById("collected").textContent = `Data from ${dataDate}.`;


  // ---------- typewriter ink ----------
  // Each struck letter gets its own ink density and a hair of baseline drift,
  // seeded by position so the same page always types the same way.
  const INK_SEL = ".tab-label, label > span, h1, h2, p, dt, dd, td, th, .casehead b, .casehead span, .label, .alias, .links a, .grid100-key span, .calls__big b, .calls__big span, .stamp, #ledger-count";
  function inkify(root) {
    root.querySelectorAll(INK_SEL).forEach((el) => {
      if (el.dataset.inked) return;
      el.dataset.inked = "1";
      // the uneven-strike mask only reads on large type; small type skips it
      const big = parseFloat(getComputedStyle(el).fontSize) >= 22;
      let n = 0;
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walk.nextNode()) { const tn = walk.currentNode; if (!tn.parentElement.closest("x-c, button.btn, a.btn, input")) nodes.push(tn); }
      nodes.forEach((t) => {
        const frag = document.createDocumentFragment();
        // words stay whole so lines only break at spaces
        t.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.appendChild(document.createTextNode(word)); return; }
          const w = document.createElement("x-w");
          for (const ch of word) {
            const r1 = Math.abs(Math.sin(++n * 12.9898 + ch.charCodeAt(0) * 78.233) * 43758.5453) % 1;
            const r2 = Math.abs(Math.sin(n * 39.346 + 11.135) * 24634.6345) % 1;
            const r3 = Math.abs(Math.sin(n * 7.13 + 3.7) * 9631.17) % 1;
            const r4 = Math.abs(Math.sin(n * 91.7 + ch.charCodeAt(0)) * 3517.3) % 1;
            const c = document.createElement("x-c");
            c.textContent = ch;
            // how hard the key landed (alpha in the colour: no extra layer per letter)
            let css = `color:color-mix(in srgb,currentColor ${Math.round(90 + r1 * 10)}%,transparent);` +
              // off the baseline and a hair sideways
              `left:${((r3 - 0.5) * 0.6).toFixed(2)}px;top:${((r2 - 0.5) * 1.1).toFixed(2)}px;`;
            // now and then a slight tilt
            if (r4 > 0.85) css += `transform:rotate(${((r3 - 0.5) * 1.6).toFixed(2)}deg);`;
            // the typebar rarely lands square: one edge of the letter prints lighter
            if (big) {
              const side = [180, 0, 90, 270][Math.floor(r3 * 4)];
              const m = `linear-gradient(${side}deg,#000 35%,rgba(0,0,0,${(0.78 + r4 * 0.2).toFixed(2)}))`;
              css += `-webkit-mask-image:${m};mask-image:${m};`;
            }
            c.style.cssText = css;
            // a ghosted double strike on the odd key
            if (r2 > 0.96) c.className = "g";
            w.appendChild(c);
          }
          frag.appendChild(w);
        });
        t.replaceWith(frag);
      });
    });
  }

  // ---------- subjects table ----------
  const tbody = document.getElementById("ledger-body");
  const PAGE = 25;
  const DEFAULT_DIR = { m: -1, wk: -1, d: -1, ra: -1, dn: -1 };
  let sortKey = "m", dir = -1, limit = PAGE, filter = "";

  function sorted() {
    const list = people.filter((p) => (sortKey === "dn" || sortKey === "ra" ? p[sortKey] != null : p[sortKey]));
    list.sort((a, b) => dir * ((a[sortKey] ?? 0) - (b[sortKey] ?? 0)) || (b.m || 0) - (a.m || 0));
    return list;
  }
  function rows() {
    let list = sorted().map((p, i) => ({ p, pos: i + 1 }));
    if (filter) list = list.filter(({ p }) => (p.x || "").toLowerCase().includes(filter) || p.u.toLowerCase().includes(filter));
    return list;
  }

  // FOMO trader at the same 30-day rank (FomoRadar's board of trading profit).
  const F = window.FOMO || { rows: [] };
  const fomoAt = new Map(F.rows.map((r) => [r.r, r]));
  const signed = (n) => (n == null ? "—" : (n < 0 ? "−" : "+") + usdShort(Math.abs(n)));
  const fomoCells = (p) => {
    const f = fomoAt.get(p.rank);
    if (!f) return `<td class="col-fomo sep dim">—</td><td class="num col-fomo dim">—</td>`;
    return `<td class="col-fomo sep"><a href="https://fomoradar.io/traders/${encodeURIComponent(f.h)}" target="_blank" rel="noopener">@${esc(f.h)}</a></td><td class="num col-fomo${f.pnl < 0 ? " down" : ""}">${signed(f.pnl)}</td>`;
  };
  const ledgerEl = document.querySelector(".ledger");
  const vsBtn = document.getElementById("vs");
  if (!F.rows.length) vsBtn.hidden = true;
  vsBtn.addEventListener("click", () => {
    const on = !ledgerEl.classList.contains("is-vs");
    ledgerEl.classList.toggle("is-vs", on);
    document.getElementById("subjects").classList.toggle("is-vs", on);
    vsBtn.setAttribute("aria-pressed", String(on));
    vsBtn.classList.toggle("btn--solid", on);
    if (on) { sortKey = "m"; dir = -1; }
    limit = PAGE;
    renderLedger();
  });
  if (/[?&]vs\b/.test(location.search) && F.rows.length) vsBtn.click();

  if (F.snap) document.getElementById("fomo-asof").textContent = `, ${F.snap}`;

  function renderLedger() {
    const list = rows();
    const shown = list.slice(0, limit);
    const money = (key, v, cls = "") => `<td class="num ${cls}${sortKey === key ? " is-sort" : ""}${!v ? " dim" : ""}">${usd(v)}</td>`;
    tbody.innerHTML = shown
      .map(
        ({ p, pos }) => `<tr data-k="${esc(slug(p))}">
        <td class="num n">${String(pos).padStart(2, "0")}</td>
        <td class="who"><a href="#${encodeURIComponent(slug(p))}">${esc(who(p))}</a>${p.x ? `<span class="sub">${esc(p.u)}</span>` : ""}</td>
        ${money("m", p.m)}
        <td class="num col-ra${sortKey === "ra" ? " is-sort" : ""}${p.ra == null ? " dim" : ""}">${usdShort(p.ra)}</td>
        ${money("wk", p.wk, "col-wk")}${money("d", p.d, "col-d")}
        ${fomoCells(p)}
        <td class="num col-dn${p.dn == null ? " dim" : " down"}">${p.dn == null ? "—" : p.dn + "%"}</td>
      </tr>`
      )
      .join("");
    document.getElementById("ledger-count").textContent = `${shown.length} of ${list.length}`;
    document.getElementById("more").hidden = shown.length >= list.length;
    inkify(tbody);
    document.querySelectorAll(".ledger th[data-sort]").forEach((th) => {
      const on = th.dataset.sort === sortKey;
      th.classList.toggle("is-on", on);
      th.setAttribute("aria-sort", on ? (dir < 0 ? "descending" : "ascending") : "none");
      th.querySelector(".arrow").textContent = on ? (dir < 0 ? "↓" : "↑") : "";
    });
  }

  document.querySelectorAll(".ledger th[data-sort] button").forEach((b) =>
    b.addEventListener("click", () => {
      const key = b.parentElement.dataset.sort;
      if (key === sortKey) dir = -dir;
      else { sortKey = key; dir = DEFAULT_DIR[key]; }
      limit = PAGE;
      renderLedger();
    })
  );
  document.getElementById("filter").addEventListener("input", (e) => { filter = norm(e.target.value); limit = PAGE; renderLedger(); });
  document.getElementById("more").addEventListener("click", () => { limit += PAGE * 4; renderLedger(); });
  tbody.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; // the link itself sets the hash
    const tr = e.target.closest("tr[data-k]");
    if (tr) location.hash = encodeURIComponent(tr.dataset.k);
  });
  renderLedger();

  // ---------- submissions go to this address (empty: section hidden) ----------
  const SUBMIT_TO = "";
  const tip = document.getElementById("tip");
  // no address yet: the section stays out of the page, and Sources keeps number 3
  if (!SUBMIT_TO) {
    document.getElementById("submit")?.remove();
    const n = document.querySelector(".notes .sec i");
    if (n) n.textContent = "3.";
  }
  inkify(document.getElementById("index-leaf"));

  inkify(document.querySelector(".folder__tab"));

  // ---------- submissions: compose an email in the visitor's mail app ----------
  if (tip && SUBMIT_TO) tip.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = new FormData(tip), msg = document.getElementById("tip-msg");
    const handle = String(f.get("handle") || "").trim().replace(/^@*/, "@");
    if (handle.length < 2) { msg.textContent = "Add the X handle."; tip.handle.focus(); return; }
    const body = [
      `X handle: ${handle}`,
      `pump.fun profile or wallet: ${String(f.get("wallet") || "").trim() || "-"}`,
      `Evidence: ${String(f.get("link") || "").trim() || "-"}`,
      "",
      String(f.get("note") || "").trim(),
    ].join("\n");
    location.href = `mailto:${SUBMIT_TO}?subject=${encodeURIComponent("Pumpfunded submission: " + handle)}&body=${encodeURIComponent(body)}`;
    msg.textContent = "Your mail app should open with this filled in. Press send there.";
  });

  // ---------- search ----------
  const msg = document.getElementById("search-msg");
  document.getElementById("lookup").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = norm(document.getElementById("q").value);
    if (!q) return;
    const p = byKey.get(q);
    if (!p) { msg.textContent = `No file on @${q}. Only the top 500 per window are listed.`; return; }
    msg.textContent = "";
    location.hash = encodeURIComponent(slug(p));
  });

  // ---------- subject page ----------
  function subjectHTML(p) {
    const list = sorted();
    const i = list.indexOf(p);
    const prev = i > 0 ? list[i - 1] : null;
    const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
    const field = (label, value, cls = "") => `<div><dt>${label}</dt><span class="lead"></span><dd class="${cls}">${value}</dd></div>`;
    const squares = p.dn != null ? Array.from({ length: 100 }, (_, k) => `<i class="${k < p.dn ? "d" : ""}"></i>`).join("") : "";
    const worth = p.hold != null ? Math.round(p.hold * 100) : null;

    return `<div class="sheet">
      <div class="clip" aria-hidden="true"></div>
      ${p.rank % 3 === 1 ? '<i class="stain stain--b" aria-hidden="true"></i>' : ""}
      <i class="stain stain--mug" aria-hidden="true"></i>
      <header class="casehead">
        <div><span>FILE NO.</span><b>PF-0001 / ${String(p.rank).padStart(3, "0")}</b></div>
        <div><span>RE</span><b>${esc(who(p).toUpperCase())}</b></div>
        <div><span>DATE</span><b>${esc(dataDate)}</b></div>
      </header>

      <nav class="file-nav">
        <a class="btn" href="#" data-back>&larr; ALL SUBJECTS</a>
        <span class="pager">
          ${prev ? `<a class="btn" href="#${encodeURIComponent(slug(prev))}" aria-label="Previous subject">&lsaquo; PREV</a>` : ""}
          ${next ? `<a class="btn" href="#${encodeURIComponent(slug(next))}" aria-label="Next subject">NEXT &rsaquo;</a>` : ""}
        </span>
      </nav>

      <div class="subject-head">
        <div>
          <div class="label">SUBJECT</div>
          <h1>${esc(who(p))}</h1>
          <div class="alias">pump.fun/${esc(p.u)}${p.v ? " &middot; verified" : ""}</div>
        </div>
        <span class="stamp">PAID</span>
      </div>

      <div class="record">
        <div>
          <p class="section-label"><i>A.</i>PAID BY PUMP.FUN</p>
          <dl class="fields">
            ${field("Last 30 days", usd(p.m))}
            ${field("Last 7 days", usd(p.wk))}
            ${field("Last 24 hours", usd(p.d))}
            ${field("Payouts, 30 days", p.n ?? "—")}
            ${field("Rank, 30 days", p.m ? `#${p.rank}${totalEarners ? ` of ${totalEarners.toLocaleString("en-US")}` : ""}` : "—")}
            ${field("Since launch (13 Aug)", usdShort(p.ra))}
          </dl>
        </div>
        <div class="calls">
          <p class="section-label"><i>B.</i>CALL RECORD, LAST 100</p>
          ${p.dn != null ? `
            <div class="calls__big"><b>${p.dn}%</b><span>of the coins they called now trade below the price when they called them.</span></div>
            <div class="grid100" role="img" aria-label="${p.dn} of 100 calls down">${squares}</div>
            <div class="grid100-key"><span><i class="d"></i>down since the call</span><span><i></i>still up</span></div>
            <dl class="fields" style="margin-top:14px">
              ${field("Hit 2x at some point", p.h2 + "%")}
              ${field("Median peak", p.pk != null ? p.pk + "x" : "—")}
              ${field("Median call today", p.hold + "x", "red")}
            </dl>
            ${worth != null ? `<p class="nodata">A typical $100 buy at their call is worth about $${worth} now.</p>` : ""}
          ` : `<p class="nodata">No call record measured for this account.</p>`}
        </div>
      </div>

      <p class="section-label links-label"><i>C.</i>REFERENCES</p>
      <div class="links">
        <a href="https://pump.fun/profile/${encodeURIComponent(p.u)}" target="_blank" rel="noopener">pump.fun profile &#8599;</a>
        ${p.w ? `<a href="https://solscan.io/account/${encodeURIComponent(p.w)}" target="_blank" rel="noopener">Payout wallet &#8599;</a>` : ""}
        ${p.x ? `<a href="https://x.com/${encodeURIComponent(p.x)}" target="_blank" rel="noopener">X profile &#8599;</a>` : ""}
      </div>

      <div class="card">
        <p class="section-label"><i>D.</i>SHARE</p>
        <img class="card__img" alt="Share card for ${esc(who(p))}">
        <div class="card__actions">
          <button type="button" class="btn" data-download>DOWNLOAD</button>
          <a class="btn btn--solid" data-post target="_blank" rel="noopener">POST ON X</a>
        </div>
      </div>
    </div>`;
  }

  function shareText(p) {
    const paid = p.ra ? `${usdShort(p.ra)} by pump.fun since August` : `${usdShort(p.m || p.wk || p.d)} by pump.fun this month`;
    const worth = p.hold != null && p.hold < 1 ? (p.hold < 0.01 ? "under $1" : "$" + Math.round(p.hold * 100)) : null;
    return `${who(p)} has been paid ${paid}.${p.dn != null ? ` ${p.dn}% of the coins they called are now below the call price.` : ""}${worth ? ` $100 on their typical call is now ${worth}.` : ""}`;
  }

  // ---------- page turning ----------
  const book = document.getElementById("book");
  const indexLeaf = document.getElementById("index-leaf");
  let current = indexLeaf;
  let currentPerson = null;
  let indexScroll = 0;
  let cameFromIndex = false;
  let busy = Promise.resolve();

  function buildSubjectLeaf(p) {
    const leaf = document.createElement("section");
    leaf.className = "leaf";
    leaf.dataset.page = slug(p);
    leaf.innerHTML = `<div class="face face--front">${subjectHTML(p)}</div>
      <div class="face face--back" aria-hidden="true"><div class="sheet sheet--blank"></div></div>`;
    inkify(leaf);
    leaf.querySelector("[data-back]").addEventListener("click", (e) => {
      e.preventDefault();
      if (cameFromIndex) history.back();
      else location.hash = "";
    });
    const shareURL = location.href.split("#")[0] + "#" + encodeURIComponent(slug(p));
    leaf.querySelector("[data-post]").href =
      "https://x.com/intent/post?text=" + encodeURIComponent(shareText(p)) + "&url=" + encodeURIComponent(shareURL);
    if (window.PumpCard) {
      window.PumpCard.render(p, { date: dataDate, rank: p.m ? p.rank : null }).then((canvas) => {
        const img = leaf.querySelector(".card__img");
        if (!img) return;
        img.src = canvas.toDataURL("image/png");
        leaf.querySelector("[data-download]").onclick = () =>
          canvas.toBlob((blob) => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `pumpfunded-${slug(p)}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          });
      });
    }
    return leaf;
  }

  const folderTop = () => book.closest(".folder").getBoundingClientRect().top + window.scrollY - 90;

  function scrollToFolder() {
    const target = Math.max(0, folderTop());
    if (window.scrollY <= target + 4) return Promise.resolve();
    window.scrollTo({ top: target, behavior: reduceMotion ? "auto" : "smooth" });
    return new Promise((res) => {
      const t0 = performance.now();
      (function wait() {
        if (Math.abs(window.scrollY - target) < 4 || performance.now() - t0 > 700) res();
        else requestAnimationFrame(wait);
      })();
    });
  }

  // A page turn in a top-bound case file: the sheet lifts from the bottom,
  // swings up over the clip edge and falls down behind the stack. The sheet is
  // cloned into hinged horizontal strips so it bends like paper: the bottom
  // edge leads as it lifts and trails as it falls. Each strip is lit by its
  // angle, and a shadow follows the lifted edge across the sheet below.
  const STRIPS = 12;
  const TURN_MS = 1050;

  // A strip only shows a 1/STRIPS slice of the page, so its copy keeps only
  // what falls in that slice. Everything else becomes an empty box of the
  // same size (layout doesn't shift) or is hidden (inline content).
  function sliceClone(orig, clone, top, bot, rectOf) {
    const oc = orig.children, cc = Array.from(clone.children);
    for (let k = 0; k < oc.length && k < cc.length; k++) {
      const o = oc[k], c = cc[k], r = rectOf(o);
      if (!r.width && !r.height) { if (o.children.length) sliceClone(o, c, top, bot, rectOf); continue; }
      if (r.bottom < top || r.top > bot) collapse(o, c, r, rectOf);
      else if (r.top < top || r.bottom > bot) sliceClone(o, c, top, bot, rectOf);
    }
  }
  function collapse(o, c, r, rectOf) {
    const d = getComputedStyle(o).display;
    // inline content (and inline-blocks, whose baseline depends on their text) stays, unpainted
    if (d.startsWith("inline") || d === "contents" || o instanceof SVGElement) { c.style.visibility = "hidden"; return; }
    if (d.startsWith("table") && d !== "table-cell" && d !== "table-caption") {
      const oc = o.children, cc = Array.from(c.children);
      for (let k = 0; k < oc.length; k++) collapse(oc[k], cc[k], rectOf(oc[k]), rectOf);
      return;
    }
    c.replaceChildren();
    c.style.cssText += `;box-sizing:border-box;width:${r.width}px;height:${r.height}px;min-width:0;min-height:0;flex:none`;
  }
  // shading a strip by changing only opacities, which the compositor handles
  function shadeLayers() {
    const el = document.createElement("i");
    el.className = "strip__shade";
    el.innerHTML = "<b></b><b class=dn></b><b class=up></b>";
    const [flat, dn, up] = el.children;
    return { el, set(a, b) {
      flat.style.opacity = a.toFixed(3);
      dn.style.opacity = Math.max(0, b - a).toFixed(3);
      up.style.opacity = Math.max(0, a - b).toFixed(3);
    } };
  }

  function buildTurner(leaf) {
    const front = leaf.querySelector(".face--front");
    const base = front.getBoundingClientRect().top, cache = new Map();
    const rectOf = (el) => {
      let r = cache.get(el);
      if (!r) { const b = el.getBoundingClientRect(); r = { top: b.top - base, bottom: b.bottom - base, width: b.width, height: b.height }; cache.set(el, r); }
      return r;
    };
    const W = leaf.offsetWidth;
    const top = book.getBoundingClientRect().top;
    // only the part of the sheet that is on screen is animated
    const H = Math.max(200, Math.min(leaf.offsetHeight, innerHeight - top + 40));
    const sh = H / STRIPS;
    const tn = document.createElement("div");
    tn.className = "turner";
    tn.style.width = W + "px";
    tn.style.height = H + "px";
    const strips = [];
    let parent = tn;
    for (let i = 0; i < STRIPS; i++) {
      const strip = document.createElement("div");
      strip.className = "strip";
      strip.style.cssText = `top:${i ? sh : 0}px;width:${W}px;height:${sh + (i < STRIPS - 1 ? 1 : 0)}px`;
      const f = document.createElement("div");
      f.className = "strip__face";
      const clone = front.cloneNode(true);
      // ids must stay unique: drop plain ones, give svg ones (clip paths,
      // gradients) a per-strip suffix and point their references at it
      const ren = new Map();
      clone.querySelectorAll("[id]").forEach((n) => {
        if (!n.closest("svg")) return n.removeAttribute("id");
        ren.set(n.id, n.id + "-s" + i); n.id += "-s" + i;
      });
      if (ren.size) clone.querySelectorAll("svg *").forEach((n) => {
        for (const at of ["clip-path", "fill", "stroke", "mask", "filter", "href"]) {
          const v = n.getAttribute(at);
          if (v && v.includes("#")) n.setAttribute(at, v.replace(/#([\w-]+)/, (m, id) => (ren.has(id) ? "#" + ren.get(id) : m)));
        }
      });
      clone.style.top = -i * sh + "px";
      clone.style.width = W + "px";
      sliceClone(front, clone, i * sh - 2, (i + 1) * sh + 2, rectOf);
      const shF = shadeLayers();
      f.append(clone, shF.el);
      const back = document.createElement("div");
      back.className = "strip__face strip__face--back sheet";
      back.style.backgroundPosition = `0 ${-i * sh}px`;
      const shB = shadeLayers();
      back.append(shB.el);
      strip.append(f, back);
      parent.appendChild(strip);
      parent = strip;
      strips.push({ strip, shF, shB });
    }
    return { tn, strips, H, sh };
  }

  // The page turn is simulated, not keyframed. The sheet is a chain of paper
  // strips hinged at the top edge. A hand lifts the bottom edge and carries it
  // over; the rest follows through the paper's stiffness, so the edge leads and
  // the sheet curls. Past vertical its own weight flops it over, it swings a
  // little past rest behind the stack and settles. Returns t (0..1) -> angles.
  const END = 275;
  const K = { bend: 5000, hand: 3000, grav: 80, drag: 12 };
  function simulateTurn(H, dir) {
    const N = STRIPS, STEPS = 600, dt = TURN_MS / 1000 / STEPS, R = Math.PI / 180;
    const a0 = (dir > 0 ? 0 : END) * R, a1 = (dir > 0 ? END : 0) * R;
    const th = new Array(N).fill(a0), w = new Array(N).fill(0), acc = new Array(N);
    const out = [th.map((v) => v / R)];
    for (let s = 1; s <= STEPS; s++) {
      const t = Math.min(1, s / STEPS / 0.8);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const phi = a0 + (a1 - a0) * e;
      const grip = Math.min(1, t / 0.08);
      for (let i = 0; i < N; i++) {
        const v = th[i], l = i ? th[i - 1] : v, r = i < N - 1 ? th[i + 1] : v;
        let a = K.bend * (l - 2 * v + r);
        a -= K.grav * Math.cos(v) * (N - i) / N;   // the weight of the paper past this fold
        a -= K.drag * w[i];
        if (i === N - 1) a += K.hand * grip * (phi - v);
        if (i >= N - 3) a += K.hand * grip * 0.25 * (phi - v);
        acc[i] = a;
      }
      for (let i = 0; i < N; i++) {
        w[i] += acc[i] * dt; th[i] += w[i] * dt;
        // it can't sink into the stack it lies on
        if (phi < (dir > 0 ? 150 : 120) * R && th[i] < 0) { th[i] = 0; w[i] = Math.max(0, w[i]); }
      }
      out.push(th.map((v) => v / R));
    }
    const last = out.length - 1, from = Math.floor(last * 0.86);
    for (let s = from; s <= last; s++) {
      const k = (s - from) / (last - from), m = k * k * (3 - 2 * k);
      out[s] = out[s].map((v) => v + (a1 / R - v) * m);
    }
    return (t) => {
      const f = Math.min(last, Math.max(0, t * last)), i = Math.floor(f), j = Math.min(last, i + 1), u = f - i;
      const row = out[i].map((v, n) => v + (out[j][n] - v) * u);
      row.push(row[N - 1]);
      return row;
    };
  }

  // angles: one per strip (plus the free edge), from simulateTurn.
  function poseTurner(T, shadow, angles) {
    const shade = (A, base) => Math.min(0.75, base + 0.5 * (1 - Math.abs(Math.cos((A * Math.PI) / 180))));
    let prev = 0, edge = 0;
    T.strips.forEach((st, i) => {
      const A = angles[i], B = (angles[i] + angles[i + 1]) / 2;
      // rotateX(+) brings the lower edge toward the reader
      st.strip.style.transform = `rotateX(${(A - prev).toFixed(3)}deg)`;
      prev = A;
      edge += T.sh * Math.cos((A * Math.PI) / 180);
      st.shF.set(shade(A, 0), shade(B, 0));
      st.shB.set(shade(A, 0.06), shade(B, 0.06));
    });
    // once the whole sheet is over the top, it passes behind the stack
    T.tn.classList.toggle("is-behind", Math.min(...angles) >= 180);
    // shadow cast on the sheet below, just past the lifted edge
    const lift = Math.max(0, Math.sin((Math.PI * Math.min(angles[STRIPS], 180)) / 180));
    const y = Math.max(0, edge);
    const w = 40 + 260 * lift;
    // one pre-drawn gradient, moved and stretched: no repaint per frame
    const gone = Math.max(...angles) >= 180 && y <= 0;
    shadow.style.opacity = gone ? 0 : lift.toFixed(3);
    shadow.firstChild.style.transform = `translateY(${(y - 4).toFixed(1)}px) scaleY(${((w + 4) / 300).toFixed(4)})`;
  }

  // ---------- page sound ----------
  // Synthesised, no file: grainy noise filtered and shaped to the turn.
  // Browsers only allow audio after a gesture, so it starts on the first one.
  let actx = null, noise = null;
  function audio() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!actx) {
      actx = new AC();
      const len = Math.floor(actx.sampleRate * 1.5);
      noise = actx.createBuffer(1, len, actx.sampleRate);
      const d = noise.getChannelData(0);
      // paper is crackle, not hiss: short random crinkles over a quiet bed
      let burst = 0;
      for (let i = 0; i < len; i++) {
        if (Math.random() < 0.004) burst = Math.max(burst, 0.4 + Math.random() * 0.8);
        burst *= 0.985;
        d[i] = (Math.random() * 2 - 1) * (0.04 + burst);
      }
    }
    if (actx.state === "suspended") actx.resume();
  }
  addEventListener("pointerdown", audio, { once: true, capture: true });
  addEventListener("keydown", audio, { once: true, capture: true });

  function rustle(ms) {
    if (!actx) return;
    const t = actx.currentTime + 0.03, s = ms / 1000;
    const out = actx.createGain();
    out.gain.value = 0.6;
    // take the top off: that's where the hiss lives
    const tone = actx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 3800;
    out.connect(tone).connect(actx.destination);
    const layer = (at, len, type, f0, f1, q, peak) => {
      const src = actx.createBufferSource();
      src.buffer = noise;
      const f = actx.createBiquadFilter();
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(f0, at);
      f.frequency.exponentialRampToValueAtTime(f1, at + len);
      const g = actx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(peak, at + len * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      src.connect(f).connect(g).connect(out);
      src.start(at, Math.random() * 0.4, len + 0.05);
    };
    layer(t, s * 0.22, "bandpass", 1600, 2400, 0.9, 0.35);          // the edge peels off the stack
    layer(t + s * 0.12, s * 0.5, "bandpass", 450, 1300, 0.7, 0.6);  // the sheet swinging over
    layer(t + s * 0.7, s * 0.06, "bandpass", 1100, 700, 1.0, 0.5);  // it slaps down
    layer(t + s * 0.7, s * 0.16, "lowpass", 500, 180, 0.7, 0.7);    // and settles
  }

  function turn(next, direction) {
    const old = current;
    if (old === next) return Promise.resolve();
    next.hidden = false;
    if (reduceMotion) {
      old.hidden = true;
      if (old !== indexLeaf) old.remove();
      current = next;
      return Promise.resolve();
    }
    // Keep the 3D perspective centred on what the reader is looking at.
    const bookTop = book.getBoundingClientRect().top + window.scrollY;
    book.style.perspectiveOrigin = `50% ${Math.max(0, window.scrollY + innerHeight / 2 - bookTop)}px`;

    const turning = direction > 0 ? old : next;
    const under = direction > 0 ? next : old;
    const T = buildTurner(turning);
    const shadow = document.createElement("i");
    shadow.className = "under-shadow";
    shadow.innerHTML = "<b></b>";
    under.classList.add("is-under");
    under.appendChild(shadow);
    turning.classList.add("is-ghost");
    const at = simulateTurn(T.H, direction);
    poseTurner(T, shadow, at(0));
    book.appendChild(T.tn);

    window.__pfTurning = true;
    rustle(TURN_MS);
    return new Promise((res) => {
      let t0 = 0;
      const frame = (now) => {
        if (!t0) t0 = now;
        const t = Math.min(1, (now - t0) / TURN_MS);
        poseTurner(T, shadow, at(t));
        if (t < 1) return requestAnimationFrame(frame);
        T.tn.remove();
        shadow.remove();
        turning.classList.remove("is-ghost");
        under.classList.remove("is-under");
        old.hidden = true;
        if (old !== indexLeaf) old.remove();
        current = next;
        window.__pfTurning = false;
        res();
      };
      // two frames: the first paints the new strips, the second starts the clock
      requestAnimationFrame(() => requestAnimationFrame(frame));
    });
  }

  // Exposed so a headless test can render a single frame of the turn.
  window.__pfPose = (p) => {
    const leaf = current, T = buildTurner(leaf), sh = document.createElement("i");
    sh.className = "under-shadow";
    sh.innerHTML = "<b></b>";
    leaf.classList.add("is-ghost");
    book.appendChild(T.tn);
    poseTurner(T, sh, simulateTurn(T.H, 1)(p));
  };

  function route() {
    const key = norm(decodeURIComponent(location.hash.slice(1)));
    const p = key ? byKey.get(key) : null;

    busy = busy.then(async () => {
      if (!p) {
        if (current === indexLeaf) return;
        await scrollToFolder();
        await turn(indexLeaf, -1);
        currentPerson = null;
        cameFromIndex = false;
        window.scrollTo(0, indexScroll);
        return;
      }
      if (currentPerson === p) return;
      const leaf = buildSubjectLeaf(p);
      leaf.hidden = true;
      book.appendChild(leaf);
      let direction = 1;
      if (current === indexLeaf) {
        indexScroll = window.scrollY;
        cameFromIndex = true;
      } else if (currentPerson) {
        const list = sorted();
        direction = list.indexOf(p) >= list.indexOf(currentPerson) ? 1 : -1;
      }
      await scrollToFolder();
      await turn(leaf, direction);
      currentPerson = p;
    });
  }

  window.addEventListener("hashchange", route);

  // First load: open a subject directly, without a page turn.
  const key0 = norm(decodeURIComponent(location.hash.slice(1)));
  const p0 = key0 ? byKey.get(key0) : null;
  if (p0) {
    const leaf = buildSubjectLeaf(p0);
    book.appendChild(leaf);
    indexLeaf.hidden = true;
    current = leaf;
    currentPerson = p0;
  } else if (key0) {
    msg.textContent = `No file on @${key0}. Only the top 500 per window are listed.`;
  }

  // Exposed for testing the page turn.
  window.__pf = { route };
})();
