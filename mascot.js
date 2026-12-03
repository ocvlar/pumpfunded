// Hero illustration: the pill with a money gun, paying out to masked figures.
// Pure SVG + requestAnimationFrame. Renders into any element with [data-mascot].
(function () {
  "use strict";
  const host = document.querySelector("[data-mascot]");
  if (!host) return;

  const NS = "http://www.w3.org/2000/svg";
  const W = 700, H = 400, GROUND = 352;
  const MUZZLE = { x: 322, y: 205 };

  host.innerHTML = `
<svg class="mascot" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cartoon: a grinning pill fires a money gun at a cheering crowd of masked figures">
  <defs>
    <clipPath id="m-pill-clip"><rect x="-40" y="-92" width="80" height="184" rx="40"/></clipPath>
    <pattern id="m-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="6" stroke="#16140f" stroke-width="1.1"/>
    </pattern>
    <g id="m-bill">
      <rect x="-22" y="-11" width="44" height="22" rx="2" fill="#dde6cc" stroke="#16140f" stroke-width="2"/>
      <rect x="-18" y="-7" width="36" height="14" rx="1" fill="none" stroke="#16140f" stroke-width=".8"/>
      <ellipse cx="0" cy="0" rx="7.5" ry="7.5" fill="#eef2e4" stroke="#16140f" stroke-width="1"/>
      <text x="0" y="3.6" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="10" fill="#16140f">$</text>
    </g>
    <g id="m-hand"><circle r="7" fill="#fbfaf6" stroke="#16140f" stroke-width="2.5"/></g>
  </defs>

  <!-- ground -->
  <line x1="18" y1="${GROUND}" x2="${W - 18}" y2="${GROUND}" stroke="#16140f" stroke-width="2"/>
  <g class="m-floor"></g>

  <!-- ===== the pill ===== -->
  <ellipse cx="160" cy="${GROUND + 1}" rx="58" ry="6" fill="#16140f" opacity=".13"/>
  <g class="m-pill">
    <!-- legs -->
    <path d="M146 318 L140 349" stroke="#16140f" stroke-width="4" stroke-linecap="round"/>
    <path d="M176 318 L184 349" stroke="#16140f" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="135" cy="350" rx="11" ry="4.5" fill="#16140f"/>
    <ellipse cx="190" cy="350" rx="11" ry="4.5" fill="#16140f"/>
    <!-- back arm, hand on hip -->
    <path d="M124 246 Q98 262 108 288 Q116 296 126 290" fill="none" stroke="#16140f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(160 232) rotate(-7)">
      <g clip-path="url(#m-pill-clip)">
        <rect x="-40" y="-92" width="80" height="92" fill="#fbfaf6"/>
        <rect x="-40" y="0" width="80" height="92" fill="#6fae6a"/>
        <rect x="14" y="-92" width="26" height="184" fill="url(#m-hatch)" opacity=".55"/>
        <path d="M-27 -70 Q-30 -40 -27 -20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".9"/>
      </g>
      <rect x="-40" y="-92" width="80" height="184" rx="40" fill="none" stroke="#16140f" stroke-width="3"/>
      <line x1="-40" y1="0" x2="40" y2="0" stroke="#16140f" stroke-width="3"/>
      <!-- face -->
      <g class="m-face">
        <path d="M-22 -60 L-6 -57" stroke="#16140f" stroke-width="3" stroke-linecap="round"/>
        <path class="m-brow" d="M6 -61 Q14 -68 23 -63" stroke="#16140f" stroke-width="3" stroke-linecap="round" fill="none"/>
        <circle cx="-13" cy="-47" r="4.2" fill="#16140f"/>
        <circle cx="14" cy="-48" r="4.2" fill="#16140f"/>
        <path d="M-15 -45 h6" stroke="#fbfaf6" stroke-width="1.6"/><path d="M12 -46 h6" stroke="#fbfaf6" stroke-width="1.6"/>
        <path d="M-17 -30 Q2 -12 22 -34 Q4 -24 -17 -30 Z" fill="#16140f" stroke="#16140f" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M-9 -28 Q3 -24 15 -31" stroke="#fbfaf6" stroke-width="2" fill="none"/>
      </g>
    </g>
  </g>

  <!-- ===== gun + firing arm ===== -->
  <g class="m-gun">
    <path d="M192 246 Q214 248 236 238" fill="none" stroke="#16140f" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(222 182)">
      <!-- loaded stack -->
      <rect x="10" y="-14" width="46" height="9" rx="1.5" fill="#dde6cc" stroke="#16140f" stroke-width="1.8"/>
      <rect x="13" y="-21" width="46" height="9" rx="1.5" fill="#dde6cc" stroke="#16140f" stroke-width="1.8"/>
      <rect x="8" y="-28" width="46" height="9" rx="1.5" fill="#dde6cc" stroke="#16140f" stroke-width="1.8"/>
      <!-- body -->
      <path d="M0 -4 H88 Q100 -4 100 8 V30 Q100 38 92 38 H0 Q-8 38 -8 30 V4 Q-8 -4 0 -4 Z" fill="#fbfaf6" stroke="#16140f" stroke-width="3"/>
      <rect x="0" y="4" width="62" height="26" fill="url(#m-hatch)" opacity=".25"/>
      <text x="31" y="23" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="10" letter-spacing="1.5" fill="#16140f">PAYOUT</text>
      <rect x="96" y="8" width="8" height="30" rx="2" fill="#16140f"/>
      <!-- grip + trigger -->
      <path d="M10 38 L4 72 Q3 78 9 78 H26 Q31 78 31 72 L32 38 Z" fill="#16140f"/>
      <path d="M34 38 Q36 54 50 52" fill="none" stroke="#16140f" stroke-width="3"/>
      <!-- hand on grip -->
      <circle cx="14" cy="46" r="8" fill="#fbfaf6" stroke="#16140f" stroke-width="2.5"/>
    </g>
    <g class="m-flash" opacity="0" transform="translate(${MUZZLE.x + 8} ${MUZZLE.y})">
      <path d="M0 0 L22 -12 M2 0 L28 0 M0 0 L22 12 M0 -4 L10 -20 M0 4 L10 20" stroke="#a8231a" stroke-width="3" stroke-linecap="round"/>
    </g>
  </g>

  <!-- ===== crowd ===== -->
  <g class="m-crowd"></g>
  <g class="m-air"></g>
</svg>`;

  const svg = host.querySelector("svg");
  const air = svg.querySelector(".m-air");
  const floor = svg.querySelector(".m-floor");
  const crowdLayer = svg.querySelector(".m-crowd");
  const gun = svg.querySelector(".m-gun");
  const flash = svg.querySelector(".m-flash");
  const pill = svg.querySelector(".m-pill");
  const brow = svg.querySelector(".m-brow");

  // ---------- crowd ----------
  const people = [
    { x: 452, s: 0.96, phase: 0.0, period: 1.05, jumpH: 26, sack: false },
    { x: 540, s: 1.06, phase: 0.4, period: 1.3, jumpH: 16, sack: true },
    { x: 628, s: 0.9, phase: 0.7, period: 0.95, jumpH: 30, sack: false }
  ].map((p) => {
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `
      <ellipse cx="0" cy="${GROUND + 1}" rx="${30 * p.s}" ry="5" fill="#16140f" opacity=".13" class="shadow"/>
      <g class="body">
        <g transform="translate(0 ${GROUND}) scale(${p.s}) translate(0 ${-GROUND})">
          <path d="M-12 ${GROUND - 2} L-10 ${GROUND - 26} M12 ${GROUND - 2} L10 ${GROUND - 26}" stroke="#16140f" stroke-width="5" stroke-linecap="round"/>
          <path d="M-31 ${GROUND - 22} Q-30 ${GROUND - 96} 0 ${GROUND - 98} Q30 ${GROUND - 96} 31 ${GROUND - 22} Z" fill="#16140f"/>
          <path d="M-14 ${GROUND - 60} H14" stroke="#4a463d" stroke-width="1.5"/>
          <g class="armL"><path d="M-22 ${GROUND - 80} L-40 ${GROUND - 128}" stroke="#16140f" stroke-width="7" stroke-linecap="round"/><use href="#m-hand" x="-41" y="${GROUND - 132}"/></g>
          <g class="armR"><path d="M22 ${GROUND - 80} L40 ${GROUND - 128}" stroke="#16140f" stroke-width="7" stroke-linecap="round"/><use href="#m-hand" x="41" y="${GROUND - 132}"/></g>
          <circle cx="0" cy="${GROUND - 120}" r="23" fill="#fbfaf6" stroke="#16140f" stroke-width="3"/>
          <rect x="-24" y="${GROUND - 132}" width="48" height="14" rx="7" fill="#16140f"/>
          <ellipse cx="-9" cy="${GROUND - 125}" rx="4" ry="3.4" fill="#fbfaf6"/><ellipse cx="9" cy="${GROUND - 125}" rx="4" ry="3.4" fill="#fbfaf6"/>
          <circle cx="-9" cy="${GROUND - 125}" r="1.6" fill="#16140f"/><circle cx="9" cy="${GROUND - 125}" r="1.6" fill="#16140f"/>
          <path class="mouth" d="M-9 ${GROUND - 109} Q0 ${GROUND - 99} 9 ${GROUND - 109} Z" fill="#16140f" stroke="#16140f" stroke-width="2" stroke-linejoin="round"/>
          ${p.sack ? `<g transform="translate(26 ${GROUND - 40})">
              <path d="M-4 -26 Q0 -32 10 -30 Q16 -28 12 -22 Q28 -14 26 6 Q24 22 6 22 Q-14 22 -14 4 Q-14 -14 -4 -22 Z" fill="#dde6cc" stroke="#16140f" stroke-width="2.5" stroke-linejoin="round"/>
              <path d="M-4 -22 Q4 -18 12 -22" stroke="#16140f" stroke-width="2" fill="none"/>
              <text x="6" y="10" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="16" fill="#16140f">$</text>
            </g>` : ""}
        </g>
      </g>`;
    g.setAttribute("transform", `translate(${p.x} 0)`);
    crowdLayer.appendChild(g);
    return {
      ...p,
      el: g,
      body: g.querySelector(".body"),
      shadow: g.querySelector(".shadow"),
      armL: g.querySelector(".armL"),
      armR: g.querySelector(".armR"),
      handY: GROUND - 132 * p.s,
      catchT: 0
    };
  });

  // ---------- bills ----------
  const bills = [];
  const MAX = 46;
  function spawn() {
    if (bills.length >= MAX) bills.shift().el.remove();
    const el = document.createElementNS(NS, "use");
    el.setAttribute("href", "#m-bill");
    air.appendChild(el);
    bills.push({
      el,
      x: MUZZLE.x, y: MUZZLE.y + (Math.random() * 10 - 5),
      vx: 250 + Math.random() * 230,
      vy: -250 + Math.random() * 190,
      rot: Math.random() * 40 - 20,
      vr: (Math.random() < 0.5 ? -1 : 1) * (220 + Math.random() * 380),
      flip: Math.random() * Math.PI * 2,
      vflip: 9 + Math.random() * 9,
      state: "air",
      t: 0
    });
  }

  // One jump cycle, u in [0,1): crouch -> launch -> airborne arc -> land squash -> rest.
  // Returns y (0..1 of jump height), sy (vertical scale), arms (0..1 how high arms fling).
  const ease = (t) => t * t * (3 - 2 * t);
  function jump(u) {
    if (u < 0.14) { const t = ease(u / 0.14); return { y: 0, sy: 1 - 0.1 * t, arms: -0.3 * t }; }
    if (u < 0.62) {
      const a = (u - 0.14) / 0.48;
      const y = 4 * a * (1 - a);
      const stretch = a < 0.5 ? 1.06 - 0.06 * ease(a * 2) : 1 + 0.03 * ease((a - 0.5) * 2);
      const sy = a < 0.08 ? 0.9 + (stretch - 0.9) * ease(a / 0.08) : stretch;
      return { y, sy, arms: 1 - Math.abs(a - 0.45) * 0.8 };
    }
    if (u < 0.76) {
      const t = (u - 0.62) / 0.14;
      const sy = t < 0.35 ? 1.03 - 0.13 * ease(t / 0.35) : 0.9 + 0.1 * ease((t - 0.35) / 0.65);
      return { y: 0, sy, arms: 0.6 * (1 - ease(t)) };
    }
    return { y: 0, sy: 1, arms: 0 };
  }

  function catchBy(b) {
    for (const p of people) {
      const hx1 = p.x - 41 * p.s, hx2 = p.x + 41 * p.s;
      const hy = p.handY - (p.lift || 0);
      const near = (hx) => Math.abs(b.x - hx) < 20 && Math.abs(b.y - hy) < 22;
      if ((near(hx1) || near(hx2)) && b.vy > 0) return p;
    }
    return null;
  }

  // ---------- firing rhythm ----------
  let shotTimer = 0, burstLeft = 9, restTimer = 0, kick = 0, flashT = 0;

  // ---------- loop ----------
  let last = 0, running = false, raf = 0, clock = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    clock += dt;

    // fire
    if (restTimer > 0) {
      restTimer -= dt;
      if (restTimer <= 0) burstLeft = 7 + Math.floor(Math.random() * 6);
    } else {
      shotTimer -= dt;
      if (shotTimer <= 0) {
        spawn();
        kick = 1;
        flashT = 0.07;
        shotTimer = 0.11 + Math.random() * 0.05;
        if (--burstLeft <= 0) restTimer = 0.7 + Math.random() * 0.5;
      }
    }
    kick = Math.max(0, kick - dt * 9);
    flashT -= dt;
    gun.setAttribute("transform", `translate(${-7 * kick} ${2 * kick}) rotate(${-5 * kick} 236 238)`);
    flash.setAttribute("opacity", flashT > 0 ? "1" : "0");
    const sway = Math.sin(clock * 2.2) * 1.5 - kick * 2.5;
    pill.setAttribute("transform", `rotate(${sway} 160 350) translate(0 ${kick * 1.5})`);
    brow.setAttribute("transform", `translate(0 ${restTimer > 0 ? -2.5 : 0})`);

    // bills
    for (let i = bills.length - 1; i >= 0; i--) {
      const b = bills[i];
      b.t += dt;
      if (b.state === "air") {
        b.vy += 520 * dt;
        b.vx *= 1 - 0.9 * dt;
        b.vy *= 1 - 0.4 * dt;
        if (b.vy > 160) b.vy = 160 + (b.vy - 160) * (1 - 2.5 * dt); // paper flutters down
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
        b.flip += b.vflip * dt;
        const p = catchBy(b);
        if (p) { b.state = "caught"; b.t = 0; p.catchT = 0.35; b.cx = p.x; }
        else if (b.y >= GROUND - 4) { b.state = "floor"; b.y = GROUND - 3; b.t = 0; b.rot = Math.random() * 16 - 8; }
        else if (b.x > W + 30) { b.el.remove(); bills.splice(i, 1); continue; }
        b.el.setAttribute("transform", `translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${Math.cos(b.flip).toFixed(3)} 1)`);
      } else if (b.state === "caught") {
        const k = b.t / 0.25;
        if (k >= 1) { b.el.remove(); bills.splice(i, 1); continue; }
        b.el.setAttribute("transform", `translate(${b.x + (b.cx - b.x) * k} ${b.y + 30 * k}) rotate(${b.rot}) scale(${1 - k} ${1 - k})`);
      } else {
        const k = Math.max(0, (b.t - 1.4) / 0.8);
        if (k >= 1) { b.el.remove(); bills.splice(i, 1); continue; }
        b.el.setAttribute("transform", `translate(${b.x} ${b.y}) rotate(${b.rot}) scale(1 0.3)`);
        b.el.setAttribute("opacity", (1 - k).toFixed(2));
      }
    }

    // crowd
    for (const p of people) {
      const j = jump((clock / p.period + p.phase) % 1);
      const lift = j.y * p.jumpH;
      p.lift = lift;
      p.catchT = Math.max(0, p.catchT - dt);
      const c = Math.sin((p.catchT / 0.35) * Math.PI); // eases in and out, no snap
      const sy = j.sy - c * 0.03;
      const sx = 1 + (1 - sy) * 0.8; // keep volume roughly constant
      p.body.setAttribute("transform", `translate(0 ${-lift}) translate(0 ${GROUND}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(0 ${-GROUND})`);
      const sh = 1 - Math.min(1, lift / 70);
      p.shadow.setAttribute("rx", (30 * p.s * sh).toFixed(1));
      p.shadow.setAttribute("opacity", (0.13 * (0.5 + sh / 2)).toFixed(3));
      // Arm pivots are in the figure's own (unscaled) coordinates.
      const up = j.arms * 14 + c * 8;
      const wave = Math.sin(clock * 7 + p.phase * 6) * 4;
      p.armL.setAttribute("transform", `rotate(${(-up - wave).toFixed(2)} -22 ${GROUND - 80})`);
      p.armR.setAttribute("transform", `rotate(${(up - wave).toFixed(2)} 22 ${GROUND - 80})`);
    }

    raf = requestAnimationFrame(frame);
  }

  function start() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  // Reduced motion: a single composed still.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    [[380, 120, -20], [430, 160, 25], [500, 110, -35], [560, 175, 15], [610, 140, -10], [470, 210, 40]].forEach(([x, y, r]) => {
      const el = document.createElementNS(NS, "use");
      el.setAttribute("href", "#m-bill");
      el.setAttribute("transform", `translate(${x} ${y}) rotate(${r})`);
      air.appendChild(el);
    });
    return;
  }

  // Only animate while visible.
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0.05 }).observe(host);
  } else start();
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
})();
