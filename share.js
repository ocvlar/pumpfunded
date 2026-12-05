// Share card: 1200x675 PNG drawn on canvas in the site's style.
(function () {
  "use strict";
  const W = 1200, H = 675;
  const C = { paper: "#f7f2e4", ink: "#26221c", ink2: "#4f483c", ink3: "#7a7060", rule: "#a99d84", red: "#b3261e", pill: "#6fae6a", bill: "#dde6cc", white: "#fbfaf6" };
  const SERIF = "'Courier Prime', 'Courier New', monospace";
  const MONO = "'Courier Prime', 'Courier New', monospace";

  const short = (n) => {
    if (n == null) return "—";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(n >= 1e7 ? 1 : 2) + "M";
    if (n >= 1e4) return "$" + Math.round(n / 1e3) + "K";
    return "$" + Math.round(n).toLocaleString("en-US");
  };

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function bill(ctx, x, y, rot, s = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(s, s);
    rrect(ctx, -33, -16, 66, 32, 3);
    ctx.fillStyle = C.bill; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.lineWidth = 1.2; ctx.strokeRect(-27, -10, 54, 20);
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fillStyle = "#eef2e4"; ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = `500 15px ${MONO}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);
    ctx.restore();
  }

  function pill(ctx, x, y, rot) {
    const w = 128, h = 296, r = w / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    // body halves
    ctx.save();
    rrect(ctx, -r, -h / 2, w, h, r);
    ctx.clip();
    ctx.fillStyle = C.white; ctx.fillRect(-r, -h / 2, w, h / 2);
    ctx.fillStyle = C.pill; ctx.fillRect(-r, 0, w, h / 2);
    // hatching on the shaded side
    ctx.strokeStyle = C.ink; ctx.globalAlpha = 0.45; ctx.lineWidth = 1.6;
    for (let i = -h; i < h; i += 9) { ctx.beginPath(); ctx.moveTo(r - 40, i); ctx.lineTo(r + 20, i + 42); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-r + 22, -h / 2 + 50); ctx.quadraticCurveTo(-r + 16, -60, -r + 22, -30); ctx.stroke();
    ctx.restore();
    // outline + seam
    rrect(ctx, -r, -h / 2, w, h, r);
    ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
    // face
    ctx.lineCap = "round";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-36, -96); ctx.lineTo(-10, -91); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, -98); ctx.quadraticCurveTo(24, -110, 38, -101); ctx.stroke();
    ctx.fillStyle = C.ink;
    ctx.beginPath(); ctx.arc(-21, -75, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, -77, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, -48); ctx.quadraticCurveTo(3, -18, 35, -54); ctx.quadraticCurveTo(6, -38, -28, -48); ctx.closePath();
    ctx.fill(); ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.stroke();
    ctx.strokeStyle = C.white; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-15, -45); ctx.quadraticCurveTo(4, -38, 24, -50); ctx.stroke();
    ctx.restore();
  }

  function stamp(ctx, text, x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = `500 30px ${MONO}`;
    const tw = ctx.measureText(text).width + 34 + text.length * 6;
    ctx.strokeStyle = C.red; ctx.lineWidth = 4;
    ctx.strokeRect(-tw / 2, -27, tw, 54);
    ctx.fillStyle = C.red; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "6px";
    ctx.fillText(text, 3, 2);
    ctx.restore();
  }

  async function render(p, opts = {}) {
    try {
      await Promise.all([
        document.fonts.load(`700 160px 'Courier Prime'`),
        document.fonts.load(`400 40px 'Courier Prime'`)
      ]);
    } catch { /* fall back to system fonts */ }

    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const ls = (v) => { if ("letterSpacing" in ctx) ctx.letterSpacing = v; };

    ctx.fillStyle = C.paper; ctx.fillRect(0, 0, W, H);
    // faint ruled lines like the site's paper
    ctx.fillStyle = "rgba(80,110,160,0.07)";
    for (let y = 31; y < H; y += 32) ctx.fillRect(0, y, W, 1);

    // masthead
    const M = 64;
    ctx.fillStyle = C.ink; ctx.font = `700 26px ${SERIF}`; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    ctx.fillText("PUMPFUNDED · FILE PF-0001", M, 84);
    ctx.font = `400 18px ${MONO}`; ctx.fillStyle = C.ink3; ctx.textAlign = "right"; ls("2px");
    ctx.fillText((opts.date || "").toUpperCase(), W - M, 82);
    ls("0px");
    ctx.fillStyle = C.ink; ctx.fillRect(M, 108, W - 2 * M, 2);

    // who + headline number
    const who = p.x ? "@" + p.x : p.u;
    const allTime = p.ra != null;
    const amount = allTime ? p.ra : p.m || p.wk || p.d;
    ctx.textAlign = "left";
    ctx.fillStyle = C.ink2; ctx.font = `500 30px ${MONO}`;
    ctx.fillText(who, M, 182);
    ctx.fillStyle = C.ink; ctx.font = `700 150px ${SERIF}`; ls("-8px");
    ctx.fillText(short(amount), M - 6, 340);
    const numW = ctx.measureText(short(amount)).width;
    ls("0px");
    ctx.fillStyle = C.ink2; ctx.font = `400 34px ${SERIF}`;
    ctx.fillText(allTime ? "paid by pump.fun since Aug 2026." : "paid by pump.fun in 30 days.", M, 400);

    // what following them did to you, set against what they were paid
    if (p.hold != null && p.hold < 1) {
      const worth = p.hold < 0.01 ? "<$1" : "$" + Math.round(p.hold * 100);
      const lead = "$100 on their typical call is now ";
      let size = 30;
      const fit = () => {
        ctx.font = `400 ${size}px ${SERIF}`; const a = ctx.measureText(lead).width;
        ctx.font = `700 ${size}px ${SERIF}`; return a + ctx.measureText(worth + ".").width;
      };
      while (fit() > 700 && size > 20) size--;
      ctx.font = `400 ${size}px ${SERIF}`; ctx.fillStyle = C.ink2;
      ctx.fillText(lead, M, 450);
      const leadW = ctx.measureText(lead).width;
      ctx.font = `700 ${size}px ${SERIF}`; ctx.fillStyle = C.red;
      ctx.fillText(worth + ".", M + leadW, 450);
    }

    stamp(ctx, "PAID", Math.min(M + numW + 80, 700), 238, -0.1);

    // illustration
    bill(ctx, 820, 170, -0.5, 1);
    bill(ctx, 1110, 150, 0.4, 0.9);
    bill(ctx, 1070, 330, -0.25, 1.05);
    bill(ctx, 795, 380, 0.6, 0.85);
    pill(ctx, 960, 300, -0.16);

    // stats row
    const stats = p.up != null
      ? [["30 days", short(p.m)], ["Hit 2x", p.h2 + "%"], ["Calls down", (100 - p.up) + "%"], p.hold < 1 && p.pk != null ? ["Median peak", p.pk + "x"] : ["Median now", p.hold + "x"]]
      : [["30 days", short(p.m)], ["7 days", short(p.wk)], ["Payouts", String(p.n ?? "—")], ["Rank", opts.rank ? "#" + opts.rank : "—"]];
    const top = 488, colW = (W - 2 * M) / 4;
    ctx.fillStyle = C.ink; ctx.fillRect(M, top, W - 2 * M, 2);
    stats.forEach(([label, val], i) => {
      const x = M + i * colW;
      if (i) { ctx.fillStyle = C.rule; ctx.fillRect(x - 1, top + 2, 2, 116); }
      const pad = i ? 26 : 0;
      ctx.fillStyle = C.ink3; ctx.font = `400 17px ${MONO}`; ls("2px");
      ctx.fillText(label.toUpperCase(), x + pad, top + 42);
      ls("0px");
      const red = label === "Calls down" || label === "Median now";
      ctx.fillStyle = red ? C.red : C.ink; ctx.font = `700 44px ${MONO}`;
      ctx.fillText(val, x + pad, top + 98);
    });
    ctx.fillStyle = C.ink; ctx.fillRect(M, top + 118, W - 2 * M, 2);

    ctx.fillStyle = C.ink3; ctx.font = `400 15px ${MONO}`; ctx.textAlign = "left";
    ctx.fillText(p.up != null ? "Payouts: pump.fun leaderboard. Calls: pumpbubble.fun, last 100." : "Payouts: pump.fun leaderboard.", M, H - 30);
    ctx.textAlign = "right";
    ctx.fillText("Not affiliated with pump.fun", W - M, H - 30);

    return cv;
  }

  window.PumpCard = { render };
})();
