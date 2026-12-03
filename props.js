// Things on the desk around the case file. Drawn top-down, lit from the lamp above.
(function () {
  "use strict";
  const desk = document.querySelector(".desk");
  // the desk props only show on wide screens (see styles.css); on phones and
  // tablets none of this is built, so nothing animates out of sight
  const MODE = document.documentElement.getAttribute("data-m") || "";
  const wide = matchMedia("(min-width: 1241px)").matches;
  // phones get the desk only in the close-up layouts (b, c)
  const close = !wide && (MODE === "b" || MODE === "c");
  if (!desk || (!wide && !close)) return;

  // Heavy glass ashtray, seen from above. The cigarette rests in the upper-right
  // notch: filter outside the bowl, burning end over it.
  const ashtray = `
<svg viewBox="0 0 300 300" width="300" height="300" class="ashtray">
  <defs>
    <radialGradient id="at-caustic" cx="58%" cy="62%" r="50%">
      <stop offset="0" stop-color="#ffd9a0" stop-opacity=".35"/><stop offset=".6" stop-color="#ffb060" stop-opacity=".08"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="at-rim" cx="50%" cy="50%" r="50%">
      <stop offset=".74" stop-color="#cfd8d2" stop-opacity="0"/>
      <stop offset=".8" stop-color="#e8eee9" stop-opacity=".22"/>
      <stop offset=".9" stop-color="#9aa69f" stop-opacity=".30"/>
      <stop offset=".97" stop-color="#f4f7f3" stop-opacity=".45"/>
      <stop offset="1" stop-color="#2a302c" stop-opacity=".55"/>
    </radialGradient>
    <radialGradient id="at-floor" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#c9d2cc" stop-opacity=".10"/><stop offset=".85" stop-color="#8d9891" stop-opacity=".16"/><stop offset="1" stop-color="#1e2420" stop-opacity=".45"/>
    </radialGradient>
    <filter id="ash-tex" x="-20%" y="-20%" width="140%" height="140%">
      <feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="3" seed="8" result="t"/>
      <feColorMatrix in="t" type="matrix" values="0 0 0 0 .62  0 0 0 0 .60  0 0 0 0 .57  0 0 0 1.4 -.35" result="c"/>
      <feComposite in="c" in2="SourceGraphic" operator="in"/>
    </filter>
    <filter id="cork" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3" result="t"/>
      <feColorMatrix in="t" type="matrix" values="0 0 0 0 .45  0 0 0 0 .22  0 0 0 0 .07  0 0 0 2 -.9" result="d"/>
      <feComposite in="d" in2="SourceGraphic" operator="in" result="dots"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="dots"/></feMerge>
    </filter>
    <linearGradient id="cig-paper" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#c2b8a2"/><stop offset=".3" stop-color="#fbf5e8"/><stop offset=".55" stop-color="#efe7d6"/><stop offset="1" stop-color="#9a8f78"/>
    </linearGradient>
    <linearGradient id="cig-filter" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9a5f2c"/><stop offset=".3" stop-color="#e2a568"/><stop offset=".6" stop-color="#c98a4e"/><stop offset="1" stop-color="#6e3f18"/>
    </linearGradient>
    <linearGradient id="cig-char" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#2a1a10"/><stop offset=".35" stop-color="#6b4a2c"/><stop offset=".7" stop-color="#c8b48f"/><stop offset="1" stop-color="#e9e5dc" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="cig-ash" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#77746d"/><stop offset=".35" stop-color="#c9c5bc"/><stop offset=".6" stop-color="#a6a299"/><stop offset="1" stop-color="#55524c"/>
    </linearGradient>
    <radialGradient id="ember" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#ffa040"/><stop offset=".65" stop-color="#d23a10"/><stop offset="1" stop-color="#6a1205" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
    <filter id="soft1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>

  <!-- light through the glass onto the desk -->
  <ellipse cx="166" cy="170" rx="104" ry="100" fill="url(#at-caustic)"/>
  <!-- the glass -->
  <circle cx="150" cy="150" r="100" fill="url(#at-floor)"/>
  <circle cx="150" cy="150" r="100" fill="url(#at-rim)"/>
  <circle cx="150" cy="150" r="74" fill="none" stroke="#e9efe9" stroke-opacity=".25" stroke-width="1"/>
  <circle cx="150" cy="150" r="70" fill="none" stroke="#11140f" stroke-opacity=".35" stroke-width="3" filter="url(#soft1)"/>
  <circle cx="150" cy="150" r="60" fill="none" stroke="#dfe7e1" stroke-opacity=".10" stroke-width="6"/>
  <circle cx="150" cy="150" r="99.5" fill="none" stroke="#0d0f0c" stroke-opacity=".6" stroke-width="1.2"/>
  <!-- notches in the rim -->
  <g fill="#0c0e0b" fill-opacity=".45">
    <rect x="43" y="143" width="16" height="14" rx="6"/>
    <rect x="143" y="243" width="14" height="16" rx="6"/>
  </g>
  <!-- rim highlights: the lamp is up and to the left -->
  <path d="M74 86 A100 100 0 0 1 150 51" fill="none" stroke="#fffaf0" stroke-opacity=".85" stroke-width="3" stroke-linecap="round" filter="url(#soft1)"/>
  <path d="M68 96 A96 96 0 0 1 80 80" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2" stroke-linecap="round"/>
  <path d="M232 196 A96 96 0 0 1 196 236" fill="none" stroke="#fffaf0" stroke-opacity=".35" stroke-width="2" stroke-linecap="round"/>
  <path d="M100 118 A62 62 0 0 1 128 94" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>

  <!-- ash and two crushed butts in the bowl -->
  <g filter="url(#ash-tex)" opacity=".9">
    <path d="M118 160 q10-12 26-8 q14 4 12 14 q-4 10-20 9 q-16-2-18-15z" fill="#8e8a82"/>
    <path d="M150 170 q8-8 18-3 q8 5 2 11 q-8 6-16 2 q-6-4-4-10z" fill="#8e8a82"/>
    <path d="M104 178 q6-6 14-2 q5 4 0 8 q-8 3-14-6z" fill="#8e8a82"/>
  </g>
  <g fill="#2d2a25" opacity=".55"><path d="M126 162 q8-4 14 1 q-6 5-14-1z"/><path d="M154 172 q5-2 8 2 q-4 3-8-2z"/></g>
  <g fill="#bdb8ae" opacity=".7"><circle cx="138" cy="158" r="1.8"/><circle cx="160" cy="174" r="1.4"/><circle cx="112" cy="180" r="1.2"/><circle cx="130" cy="170" r="1"/></g>
  <g transform="rotate(-28 130 180)">
    <path d="M110 176 h26 l2 4 l-2 4 h-26 a4 4 0 0 1 0-8z" fill="url(#cig-filter)" filter="url(#cork)"/>
    <path d="M136 176 q8 -1 12 2 q2 2 -1 4 q-5 2 -11 2z" fill="#d9d4c8"/>
    <path d="M146 178 q3 1 1 4" stroke="#2a221a" stroke-width="2" fill="none"/>
  </g>
  <g transform="rotate(64 170 140)">
    <path d="M156 136 h22 l2 4 l-2 4 h-22 a4 4 0 0 1 0-8z" fill="url(#cig-filter)" filter="url(#cork)"/>
    <path d="M178 136 q6 0 8 3 q1 2 -1 4 q-4 1 -7 1z" fill="#cfcac0"/>
  </g>
  <g fill="#e8e4dc" opacity=".8"><circle cx="105" cy="140" r="1.6"/><circle cx="182" cy="176" r="1.3"/><circle cx="160" cy="124" r="1"/></g>
  <g fill="#1d1a16" opacity=".8"><circle cx="128" cy="150" r="1.4"/><circle cx="170" cy="168" r="1.1"/><circle cx="142" cy="186" r="1"/></g>

  <!-- the lit cigarette, drawn along +x then laid in the upper-right notch -->
  <g transform="translate(150 150) rotate(-38)">
    <rect x="84" y="-7" width="16" height="14" rx="6" fill="#0c0e0b" fill-opacity=".45"/>
    <rect x="34" y="-1" width="140" height="13" rx="5" fill="#000" opacity=".5" filter="url(#soft)" transform="translate(6 8)"/>
    <rect x="132" y="-6.5" width="36" height="13" rx="2.5" fill="url(#cig-filter)" filter="url(#cork)"/>
    <rect x="131" y="-6.5" width="2" height="13" fill="#d8c48a" opacity=".9"/>
    <rect x="58" y="-6.5" width="74" height="13" fill="url(#cig-paper)"/>
    <path d="M58 -2.8 H132" stroke="#a9a397" stroke-opacity=".5" stroke-width=".6"/>
    <rect x="48" y="-6.5" width="14" height="13" fill="url(#cig-char)"/>
    <g class="ember"><ellipse cx="47.5" cy="0" rx="4" ry="6.8" fill="url(#ember)"/></g>
    <ellipse cx="49" cy="0" rx="9" ry="11" fill="#ff7a2a" opacity=".22" filter="url(#soft)" class="ember"/>
  </g>
</svg>`;

  const smoke = `<canvas class="smoke" width="360" height="560"></canvas>`;

  const mug = `
<svg viewBox="0 0 260 220" width="260" height="220">
  <defs>
    <radialGradient id="mug-out" cx="40%" cy="36%" r="66%">
      <stop offset="0" stop-color="#f4efe4"/><stop offset=".55" stop-color="#ded6c6"/><stop offset=".9" stop-color="#b3aa98"/><stop offset="1" stop-color="#7d7565"/>
    </radialGradient>
    <radialGradient id="mug-in" cx="50%" cy="50%" r="50%">
      <stop offset=".78" stop-color="#cfc7b6"/><stop offset=".9" stop-color="#9c9483"/><stop offset="1" stop-color="#ebe5d8"/>
    </radialGradient>
    <radialGradient id="mug-cof" cx="52%" cy="54%" r="50%">
      <stop offset="0" stop-color="#2a150a"/><stop offset=".7" stop-color="#1c0d05"/><stop offset=".93" stop-color="#3d210f"/><stop offset="1" stop-color="#6e4422"/>
    </radialGradient>
    <radialGradient id="mug-lamp" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff1d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff1d6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mug-h" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#efe9dd"/><stop offset=".45" stop-color="#d6cebd"/><stop offset="1" stop-color="#8f8775"/>
    </linearGradient>
    <filter id="mug-blur"><feGaussianBlur stdDeviation="1.4"/></filter>
  </defs>
  <path d="M184 84 q56 -8 56 28 q0 36 -56 28" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="20" stroke-linecap="round" filter="url(#mug-blur)" transform="translate(4 6)"/>
  <path d="M184 84 q56 -8 56 28 q0 36 -56 28" fill="none" stroke="url(#mug-h)" stroke-width="17" stroke-linecap="round"/>
  <path d="M190 86 q42 -4 44 24" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>
  <circle cx="110" cy="112" r="92" fill="url(#mug-out)"/>
  <circle cx="110" cy="112" r="80" fill="url(#mug-in)"/>
  <circle cx="110" cy="112" r="68" fill="url(#mug-cof)"/>
  <circle cx="110" cy="112" r="66" fill="none" stroke="#8a5a2e" stroke-opacity=".45" stroke-width="2.5" filter="url(#mug-blur)"/>
  <ellipse cx="90" cy="90" rx="28" ry="14" fill="url(#mug-lamp)" transform="rotate(-28 90 90)"/>
  <ellipse cx="86" cy="88" rx="8" ry="3.5" fill="#fff6e4" opacity=".55" transform="rotate(-28 86 88)"/>
  <path d="M34 82 A92 92 0 0 1 104 21" fill="none" stroke="#fffdf6" stroke-opacity=".9" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M186 150 A80 80 0 0 1 150 182" fill="none" stroke="#5b5345" stroke-opacity=".5" stroke-width="2"/>
  <path d="M172 178 q4 6 2 14 q-2 4 -5 0 q-2 -6 3 -14z" fill="#4a2a14" opacity=".7"/>
</svg>`;

  const matchbox = `
<svg viewBox="0 0 150 100" width="150" height="100">
  <defs>
    <filter id="card" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .25  0 0 0 0 .18  0 0 0 0 .1  0 0 0 .35 0" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gg"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge>
    </filter>
    <filter id="grit" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="2" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .12  0 0 0 0 .08  0 0 0 0 .05  0 0 0 1.6 -.5" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gg"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge>
    </filter>
    <linearGradient id="mb-shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".22"/>
    </linearGradient>
  </defs>
  <rect x="1" y="1" width="148" height="98" rx="3" fill="#d9ccae" filter="url(#card)"/>
  <rect x="1" y="1" width="148" height="12" fill="#5a3b26" filter="url(#grit)"/>
  <rect x="1" y="87" width="148" height="12" fill="#5a3b26" filter="url(#grit)"/>
  <g opacity=".9">
    <rect x="16" y="22" width="118" height="56" fill="#8e2a1e" filter="url(#card)"/>
    <rect x="21" y="27" width="108" height="46" fill="none" stroke="#e8dcc0" stroke-width="1"/>
    <rect x="24" y="30" width="102" height="40" fill="none" stroke="#e8dcc0" stroke-width=".5" stroke-dasharray="2 2"/>
    <text x="76" y="47" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="11" fill="#e8dcc0" letter-spacing="3">SAFETY</text>
    <text x="75" y="61" text-anchor="middle" font-family="Special Elite, Courier New, monospace" font-size="11" fill="#e8dcc0" letter-spacing="3">MATCHES</text>
  </g>
  <rect x="1" y="1" width="148" height="98" rx="3" fill="url(#mb-shade)"/>
  <path d="M3 3 h40 M110 97 h36" stroke="#f3ead6" stroke-opacity=".5" stroke-width="1"/>
</svg>`;

  const match = `
<svg viewBox="0 0 120 12" width="120" height="12">
  <rect x="12" y="4" width="104" height="4" rx="1" fill="#d9b989"/>
  <rect x="12" y="4" width="24" height="4" fill="#3a2a1c"/>
  <ellipse cx="10" cy="6" rx="8" ry="5" fill="#1e1712"/>
</svg>`;

  // Fountain pen, capped, lying on the desk. Black lacquer, gold furniture.
  const pen = `
<svg viewBox="0 0 440 44" width="440" height="44">
  <defs>
    <linearGradient id="pen-lq" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#030303"/><stop offset=".14" stop-color="#161412"/>
      <stop offset=".25" stop-color="#5c5752"/><stop offset=".3" stop-color="#e9e4da"/><stop offset=".335" stop-color="#7a746d"/>
      <stop offset=".46" stop-color="#1b1917"/><stop offset=".78" stop-color="#090807"/>
      <stop offset=".9" stop-color="#3b2b1c"/><stop offset=".96" stop-color="#1a130c"/><stop offset="1" stop-color="#020202"/>
    </linearGradient>
    <linearGradient id="pen-au" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2e1f05"/><stop offset=".16" stop-color="#8f6a22"/><stop offset=".29" stop-color="#fff4c8"/>
      <stop offset=".37" stop-color="#d7a94a"/><stop offset=".6" stop-color="#7d5a1b"/><stop offset=".84" stop-color="#3b2808"/>
      <stop offset=".93" stop-color="#a77f35"/><stop offset="1" stop-color="#241703"/>
    </linearGradient>
    <linearGradient id="pen-clip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5a4010"/><stop offset=".35" stop-color="#fff2c0"/><stop offset=".6" stop-color="#c39338"/><stop offset="1" stop-color="#4a330a"/>
    </linearGradient>
    <linearGradient id="pen-glint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <filter id="pen-b"><feGaussianBlur stdDeviation=".7"/></filter>
    <filter id="pen-b2"><feGaussianBlur stdDeviation="1.4"/></filter>
  </defs>
  <!-- barrel, tapering to a domed end -->
  <path d="M30 11.5 C22 12 14 15.5 12 22 C14 28.5 22 32 30 32.5 L246 36 L246 8z" fill="url(#pen-lq)"/>
  <rect x="24" y="11" width="6" height="22" rx="1.5" fill="url(#pen-au)"/>
  <!-- cap -->
  <path d="M246 7.5 L404 9.5 C418 10 428 15 430 22 C428 29 418 34 404 34.5 L246 36.5z" fill="url(#pen-lq)"/>
  <!-- cap bands: one wide, two fine -->
  <rect x="244" y="6.8" width="16" height="30.4" rx="1" fill="url(#pen-au)"/>
  <path d="M249 7 v30 M255 7 v30" stroke="#3a2806" stroke-width=".6" opacity=".7"/>
  <rect x="264" y="7.2" width="2.2" height="29.6" fill="url(#pen-au)"/>
  <rect x="269" y="7.3" width="2.2" height="29.4" fill="url(#pen-au)"/>
  <!-- the clip sits on top of the cap and throws a small shadow on it -->
  <path d="M286 25 L392 24.2 L402 22 L392 19.8 L286 19 z" fill="#000" opacity=".55" filter="url(#pen-b)" transform="translate(2 3.2)"/>
  <path d="M290 18.6 L392 19.6 Q404 22 392 24.4 L290 25.4 Q282 22 290 18.6z" fill="url(#pen-clip)"/>
  <ellipse cx="287" cy="22" rx="6.5" ry="5.4" fill="url(#pen-clip)"/>
  <ellipse cx="285.5" cy="20.4" rx="2.4" ry="1.4" fill="#fffbe8" opacity=".9"/>
  <!-- finial -->
  <path d="M420 13 C428 16 431 19 431 22 C431 25 428 28 420 31 C424 26 424 18 420 13z" fill="url(#pen-au)" opacity=".85"/>
  <!-- the lamp reflected in the lacquer -->
  <rect x="60" y="13.2" width="160" height="2.2" rx="1" fill="url(#pen-glint)" filter="url(#pen-b)"/>
  <rect x="90" y="13.8" width="90" height=".9" fill="#fff" opacity=".9"/>
  <rect x="300" y="13.4" width="80" height="1.3" rx=".6" fill="url(#pen-glint)" opacity=".7" filter="url(#pen-b)"/>
  <rect x="40" y="29" width="190" height="2" fill="#7a5a36" opacity=".25" filter="url(#pen-b2)"/>
</svg>`;

  // Yellow hexagonal pencil, lying on a flat face: three faces show from above.
  const pencil = `
<svg viewBox="0 0 470 22" width="470" height="22">
  <defs>
    <linearGradient id="pc-er" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#9c5552"/><stop offset=".3" stop-color="#e8a29c"/><stop offset=".55" stop-color="#d8857f"/><stop offset="1" stop-color="#7a3f3c"/>
    </linearGradient>
    <linearGradient id="pc-fe" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3528"/><stop offset=".2" stop-color="#8f8a6e"/><stop offset=".32" stop-color="#f4f0dc"/>
      <stop offset=".45" stop-color="#b9b391"/><stop offset=".75" stop-color="#5f5a45"/><stop offset=".9" stop-color="#8a8466"/><stop offset="1" stop-color="#2a2619"/>
    </linearGradient>
    <linearGradient id="pc-top" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#f6c63a"/><stop offset=".5" stop-color="#ffd659"/><stop offset="1" stop-color="#efbd2f"/>
    </linearGradient>
    <linearGradient id="pc-wood" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#c99a66"/><stop offset=".7" stop-color="#ecca9c"/><stop offset="1" stop-color="#d9b07c"/>
    </linearGradient>
    <linearGradient id="pc-lead" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1c1c1e"/><stop offset=".4" stop-color="#8d8e92"/><stop offset=".6" stop-color="#3b3c40"/><stop offset="1" stop-color="#121214"/>
    </linearGradient>
    <filter id="pc-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".02 .9" numOctaves="2" seed="4" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 .45  0 0 0 0 .27  0 0 0 0 .1  0 0 0 .9 -.2" result="g"/>
      <feComposite in="g" in2="SourceGraphic" operator="in" result="gg"/>
      <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge>
    </filter>
    <filter id="pc-b"><feGaussianBlur stdDeviation=".5"/></filter>
  </defs>
  <!-- eraser, a little worn at the end -->
  <path d="M10 3.6 Q3 4 2.6 11 Q3 18 10 18.4 L34 18.4 L34 3.6z" fill="url(#pc-er)"/>
  <path d="M6 6 Q4 11 6 16" stroke="#6e3633" stroke-width="2" fill="none" opacity=".35" filter="url(#pc-b)"/>
  <!-- ferrule, crimped -->
  <rect x="32" y="2.6" width="30" height="16.8" fill="url(#pc-fe)"/>
  <path d="M37 2.6v16.8M40 2.6v16.8M54 2.6v16.8M57 2.6v16.8" stroke="#2c2819" stroke-width=".8" opacity=".6"/>
  <path d="M38 2.8v16.4M55 2.8v16.4" stroke="#fffbe6" stroke-width=".6" opacity=".55"/>
  <rect x="44" y="7.2" width="6" height="7.6" rx="1" fill="#3a3528" opacity=".25"/>
  <!-- three painted faces -->
  <rect x="62" y="2.9" width="340" height="4.1" fill="#e3ad1c"/>
  <rect x="62" y="7" width="340" height="8" fill="url(#pc-top)"/>
  <rect x="62" y="15" width="340" height="4.1" fill="#a87309"/>
  <path d="M62 7 H402" stroke="#fff4c4" stroke-width=".7" opacity=".9"/>
  <path d="M62 15 H402" stroke="#6f4a04" stroke-width=".5" opacity=".6"/>
  <path d="M62 2.9 H402" stroke="#7a5306" stroke-width=".5" opacity=".7"/>
  <path d="M62 19.1 H402" stroke="#3a2602" stroke-width=".6" opacity=".8"/>
  <text x="120" y="13.4" font-family="Special Elite, Courier New, monospace" font-size="6.2" fill="#2a2210" letter-spacing="1.4" opacity=".75">No. 2  HB</text>
  <text x="290" y="13.4" font-family="Special Elite, Courier New, monospace" font-size="5.6" fill="#6b5a1a" letter-spacing="1" opacity=".55">SOFT</text>
  <!-- sharpened end: paint stops in scallops at the corners, then bare cedar, then graphite -->
  <path d="M402 2.9 Q410 5 404 7 Q414 11 404 15 Q410 17 402 19.1 L452 12.2 Q455 11 452 9.8z" fill="url(#pc-wood)" filter="url(#pc-grain)"/>
  <path d="M404 7 L452 10.4 M404 15 L452 11.6" stroke="#a87a4a" stroke-width=".4" opacity=".6"/>
  <path d="M445 9.4 L466 11 L445 12.6z" fill="url(#pc-lead)"/>
  <path d="M449 10.4 L462 10.9" stroke="#d6d7da" stroke-width=".5" opacity=".7"/>
</svg>`;

  // ---------- polaroids ----------
  // close prices for each pattern, 0 = bottom of the frame, 1 = top
  const PATTERNS = {
    pump:  [.30,.32,.31,.38,.46,.58,.74,.86,.90,.62,.34,.22,.16,.14,.12,.10],
    rug:   [.52,.55,.58,.57,.62,.64,.66,.65,.69,.70,.06,.05,.05,.04,.04,.04],
    bleed: [.86,.84,.80,.82,.74,.70,.72,.62,.58,.60,.50,.44,.46,.36,.30,.24],
    cat:   [.80,.76,.50,.30,.22,.34,.42,.38,.30,.22,.18,.16,.12,.10,.10,.08],
    bart:  [.30,.31,.30,.32,.31,.78,.80,.79,.81,.80,.32,.31,.30,.31,.30,.31],
  };
  const chart = (name, seed) => {
    const pr = PATTERNS[name];
    let out = "", prev = pr[0] - 0.02;
    const Y = (v) => 128 - v * 108;
    pr.forEach((c, i) => {
      const r = Math.abs(Math.sin(seed * 12.9 + i * 78.2)) ;
      const up = c >= prev, col = up ? "#4fae74" : "#e0483b";
      const hi = Math.max(c, prev) + 0.02 + r * 0.05, lo = Math.min(c, prev) - 0.02 - r * 0.04;
      const x = 14 + i * 8;
      out += `<line x1="${x + 2.5}" y1="${Y(hi)}" x2="${x + 2.5}" y2="${Y(lo)}" stroke="${col}" stroke-width=".8"/>
        <rect x="${x}" y="${Y(Math.max(c, prev))}" width="5" height="${Math.max(1, Math.abs(Y(c) - Y(prev)))}" fill="${col}"/>`;
      prev = c;
    });
    // volume underneath
    pr.forEach((c, i) => { const v = Math.abs(c - (pr[i - 1] ?? c)) * 60 + 2; out += `<rect x="${14 + i * 8}" y="${142 - v}" width="5" height="${v}" fill="#8a9ab0" opacity=".35"/>`; });
    return `<rect width="150" height="150" fill="#14181d"/>
      <g stroke="#2a3340" stroke-width=".5">${[30, 60, 90, 120].map((y) => `<line x1="0" y1="${y}" x2="150" y2="${y}"/>`).join("")}</g>
      <g filter="url(#pf-soft)">${out}</g>
      <rect width="150" height="150" fill="url(#pf-screen)"/>`;
  };
  // grainy, backlit surveillance shot: a figure in front of window blinds
  const figure = (seed) => {
    const f = seed % 2 ? -1 : 1;   // which way the head is turned
    const body = "M18 150 C 22 127 40 116 58 112 C 64 110 67 106 67 99 C 59 93 55 83 56 71 C 56 55 65 45 78 45 C 93 45 101 57 100 71 C 100 79 98 85 95 91 C 93 97 93 103 97 107 C 113 113 128 123 138 150 Z";
    return `<defs>
        <filter id="ff-b1" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="2.2"/></filter>
        <filter id="ff-b2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation=".9"/></filter>
        <filter id="ff-rim" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.6"/></filter>
        <linearGradient id="ff-room" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8d887a"/><stop offset="1" stop-color="#3a3b3c"/></linearGradient>
      </defs>
      <rect width="150" height="150" fill="url(#ff-room)"/>
      <!-- window blinds behind, out of focus -->
      <g filter="url(#ff-b1)" transform="skewY(${-6 * f}) translate(0 ${8 * f})">
        <rect x="-20" y="-10" width="190" height="170" fill="#b3ad97"/>
        ${Array.from({ length: 13 }, (_, i) => `<rect x="-20" y="${-6 + i * 12.4}" width="190" height="${6.6 - i * 0.12}" fill="#fbf4dc" opacity="${0.95 - i * 0.03}"/>`).join("")}
        <rect x="${f > 0 ? 112 : 0}" y="-10" width="40" height="170" fill="#2e2c27" opacity=".7"/>
      </g>
      <g transform="translate(${f > 0 ? 0 : 150} 0) scale(${f} 1)">
        <!-- the light behind him wraps round the edge of the figure -->
        <path d="${body}" fill="none" stroke="#efe6cc" stroke-width="3" opacity=".55" filter="url(#ff-rim)"/>
        <path d="${body}" fill="#141413" filter="url(#ff-b2)"/>
        <ellipse cx="99" cy="76" rx="3.4" ry="6" fill="#1b1a18" filter="url(#ff-b2)"/>
        <path d="M70 112 L82 128 L92 110" fill="none" stroke="#2a2925" stroke-width="2" opacity=".7" filter="url(#ff-b2)"/>
      </g>
      <rect width="150" height="150" fill="url(#pf-falloff)"/>
      <rect width="150" height="150" fill="#8a6a3a" opacity=".16" style="mix-blend-mode:multiply"/>
      <rect width="150" height="150" fill="#000" filter="url(#pf-grain)" opacity=".75"/>`;
  };
  const polaroid = (inner, seed, rot, caption, tape) => `
<div class="pol" style="transform:rotate(${rot}deg)">
<svg viewBox="0 0 176 212" width="176" height="212">
  <defs>
    <filter id="pf-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".95" numOctaves="2" seed="${seed}"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .45 -.05"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="pf-soft"><feGaussianBlur stdDeviation=".45"/></filter>
    <filter id="pf-card" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="${seed + 3}" result="n"/><feColorMatrix in="n" values="0 0 0 0 .4  0 0 0 0 .36  0 0 0 0 .3  0 0 0 .12 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="gg"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gg"/></feMerge></filter>
    <linearGradient id="pf-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".09"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
    <radialGradient id="pf-falloff" cx="50%" cy="40%" r="70%"><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></radialGradient>
    <linearGradient id="pf-gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity=".02"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="176" height="212" rx="1.5" fill="#efebe1" filter="url(#pf-card)"/>
  <g transform="translate(13 13)">
    <svg width="150" height="150" viewBox="0 0 150 150" style="overflow:hidden">${inner}</svg>
    <rect width="150" height="150" fill="none" stroke="#000" stroke-opacity=".35"/>
    <rect width="150" height="150" fill="url(#pf-gloss)"/>
  </g>
  ${caption ? `<text x="88" y="194" text-anchor="middle" font-family="'Rock Salt', 'Permanent Marker', cursive" font-size="12" fill="#1d2433" opacity=".86" transform="rotate(-1.5 88 194)">${caption}</text>` : ""}
  ${tape ? `<rect x="58" y="-8" width="62" height="20" fill="#e9dfbf" opacity=".62" transform="rotate(${tape} 88 2)"/>` : ""}
</svg></div>`;

  // ---------- coffee ----------
  const coffee = `<canvas class="coffee" width="140" height="140"></canvas><canvas class="steam" width="220" height="300"></canvas>`;

  // positions are measured from the folder's edges so the props hug it at any width
  const items = [
    { cls: "prop--photos", side: "L", x: -170, y: 110, html: polaroid(chart("pump", 3), 3, -9, "-91%") + polaroid(chart("rug", 7), 7, 7, "rug, 2 min"), under: true },
    { cls: "prop--pen", side: "L", x: -335, y: 660, rot: -64, html: pen },
    { cls: "prop--photo", side: "L", x: -215, y: 1010, html: polaroid(figure(2), 12, -6, "@Cupseyy", -4) },
    { cls: "prop--ashtray", side: "R", x: -40, y: 210, html: `<div class="at-wrap">${ashtray}</div>` + smoke },
    { cls: "prop--mug", side: "R", x: 20, y: 620, html: `<div class="mug-wrap">${mug}${coffee}</div>` },
    { cls: "prop--pencil", side: "R", x: -70, y: 1010, rot: 76, html: pencil },
    { cls: "prop--matches", side: "R", x: 40, y: 1260, rot: -14, html: matchbox + `<div class="match">${match}</div>` },
    { cls: "prop--photo", side: "L", x: -205, y: 1480, html: polaroid(figure(4), 21, 5, "@harrypauldavies", 3) },
    { cls: "prop--photo", side: "R", x: 30, y: 1640, html: polaroid(chart("bleed", 11), 11, 8, "bled out") },
    { cls: "prop--photo", side: "L", x: -190, y: 2050, html: polaroid(chart("bart", 5), 5, -4, "") + polaroid(figure(6), 31, 9, "@PoorGoat_"), under: true },
    { cls: "prop--photo", side: "R", x: 10, y: 2380, html: polaroid(chart("cat", 9), 9, -7, "-94%", 5) },
  ];

  const layer = document.createElement("div");
  layer.className = "props";
  layer.setAttribute("aria-hidden", "true");
  const over = document.createElement("div");
  over.className = "props props--over";
  over.setAttribute("aria-hidden", "true");
  // close-up on a phone: the same objects, smaller, around a full-width file.
  // l/r/t/b are px from the desk's edges; s is the scale.
  const mug2 = `<div class="mug-wrap">${mug}${coffee}</div>`;
  const closeItems = [
    { cls: "prop--photos", l: -22, t: 6, s: 0.5, html: polaroid(chart("pump", 3), 3, -9, "-91%") + polaroid(figure(2), 12, 8, "@Cupseyy"), under: true },
    { cls: "prop--ashtray", r: -12, t: 8, s: 0.5, html: `<div class="at-wrap">${ashtray}</div>` + smoke },
    { cls: "prop--photo", l: -120, t: 900, s: 0.5, rot: 10, html: polaroid(chart("rug", 7), 7, 0, ""), under: true },
    { cls: "prop--pencil", l: -14, t: 1500, s: 0.5, rot: -3, html: pencil, under: true },
    { cls: "prop--photo", r: -118, t: 2100, s: 0.5, rot: -8, html: polaroid(figure(4), 21, 0, ""), under: true },
    { cls: "prop--mug", l: 6, b: 34, s: 0.5, html: mug2 },
    { cls: "prop--pen", r: 70, b: 96, s: 0.5, rot: -20, html: pen },
    { cls: "prop--matches", r: 14, b: 22, s: 0.5, rot: -14, html: matchbox + `<div class="match">${match}</div>` },
  ];
  // only seen in the opening shot (c), before the camera pushes in
  if (MODE === "c") closeItems.push(
    { cls: "prop--pen", l: -250, t: 420, s: 0.6, rot: -64, html: pen },
    { cls: "prop--photo", r: -240, t: 380, s: 0.6, rot: 7, html: polaroid(chart("bleed", 11), 11, 0, "bled out") },
    { cls: "prop--matches", l: -200, t: 160, s: 0.6, rot: 18, html: matchbox },
  );
  if (close) {
    closeItems.forEach((it) => {
      const el = document.createElement("div");
      el.className = "prop " + it.cls + (it.r != null ? " prop--R" : "");
      const ox = it.r != null ? "100%" : "0", oy = it.b != null ? "100%" : "0";
      if (it.r != null) el.style.right = it.r + "px"; else el.style.left = it.l + "px";
      if (it.b != null) el.style.bottom = it.b + "px"; else el.style.top = it.t + "px";
      el.innerHTML = `<div class="prop__in" style="transform-origin:${ox} ${oy};transform:scale(${it.s}) rotate(${it.rot || 0}deg)">${it.html}</div>`;
      (it.under ? layer : over).appendChild(el);
    });
  } else items.forEach((it) => {
    const el = document.createElement("div");
    el.className = "prop " + it.cls;
    const edge = it.side === "L" ? "calc(50% - 550px)" : "calc(50% + 550px)";
    el.style.left = `calc(${edge} + ${it.x}px)`;
    el.style.top = it.y + "px";
    el.innerHTML = `<div class="prop__in" style="transform:rotate(${it.rot || 0}deg)">${it.html}</div>`;
    (it.under ? layer : over).appendChild(el);
  });
  desk.prepend(layer);
  desk.appendChild(over);

  // ---------- cigarette smoke ----------
  // Soft puffs leave the ember as a thin column, widen as they rise, curl in a
  // slow drifting current and fade out.
  const cv = document.querySelector(".prop--ashtray .smoke");
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, SX = 180, SY = H - 20;
    const puff = document.createElement("canvas");
    puff.width = puff.height = 64;
    const pc = puff.getContext("2d");
    const g = pc.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(236,234,228,0.9)");
    g.addColorStop(0.4, "rgba(226,224,218,0.38)");
    g.addColorStop(1, "rgba(210,206,198,0)");
    pc.fillStyle = g;
    pc.fillRect(0, 0, 64, 64);
    const parts = [];
    let t = 0, last = performance.now(), acc = 0, running = true;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    new IntersectionObserver((es) => {
      const vis = es[0].isIntersecting;
      if (vis && !running) { running = true; last = performance.now(); requestAnimationFrame(step); }
      running = vis;
    }).observe(cv);
    function spawn() {
      parts.push({ x: SX + (Math.random() - 0.5) * 0.8, y: SY, age: 0, life: 9 + Math.random() * 4, r: 1 + Math.random() * 0.6 });
    }
    // a swirling flow field (curl of a moving potential): divergence-free, so
    // particles trace coherent filaments instead of spreading like spray
    function flow(x, y, t) {
      const e = 0.6;
      const psi = (X, Y) =>
        Math.sin(X * 0.021 + t * 0.35) * Math.cos(Y * 0.017 - t * 0.27) * 1.0 +
        Math.sin(X * 0.047 - Y * 0.033 + t * 0.6) * 0.45 +
        Math.cos(X * 0.09 + Y * 0.071 - t * 0.9) * 0.18;
      const dy = (psi(x, y + e) - psi(x, y - e)) / (2 * e);
      const dx = (psi(x + e, y) - psi(x - e, y)) / (2 * e);
      return [dy, -dx];
    }
    function step(now) {
      if (!running) return;
      const dt = Math.min(0.12, Math.max(0, (now - last) / 1000));
      last = now; t += dt; acc += dt;
      while (acc > 0.012) { spawn(); acc -= 0.012; }
      ctx.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.age += dt;
        if (p.age > p.life || p.y < -30) { parts.splice(i, 1); continue; }
        const k = p.age / p.life;
        const h = Math.max(0, SY - p.y);               // height above the ember
        const turb = Math.min(1, Math.max(0, (h - 45) / 110)); // laminar first, then breaks up
        const [fx, fy] = flow(p.x, p.y, t);
        const sway = Math.sin(t * 0.3 + h * 0.01) * 6;   // the whole column leans in the draught
        p.x += (sway * (h / 160) + fx * 1500 * turb) * dt;
        p.y += (-30 + fy * 900 * turb) * dt;
        p.r += (0.5 + 6 * turb * k) * dt;
        const a = Math.min(1, p.age * 6) * Math.pow(1 - k, 1.2) * (0.17 - 0.06 * turb);
        ctx.globalAlpha = a;
        const s = p.r * 2;
        ctx.drawImage(puff, p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      if (!still) requestAnimationFrame(step);
    }
    if (still) { for (let i = 0; i < 160; i++) step(last + (i + 1) * 30); }
    else requestAnimationFrame(step);
  }

  // ---------- dust in the lamp light ----------
  const dc = document.querySelector(".cine .dust");
  if (dc && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const dx = dc.getContext("2d");
    let w = 0, h = 0;
    const size = () => { w = dc.width = innerWidth; h = dc.height = innerHeight; };
    size(); addEventListener("resize", size);
    const motes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 1.2, s: Math.random() * 100 }));
    let t0 = performance.now();
    (function frame(now) {
      if (window.__pfTurning) return requestAnimationFrame(frame);
      const t = (now - t0) / 1000;
      dx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y -= 0.0022 * m.z / 60; m.x += Math.sin(t * 0.2 + m.s) * 0.00025;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        const px = m.x * w, py = m.y * h;
        // only visible inside the cone of lamp light
        const ex = (px - w / 2) / (w * 0.42), ey = (py - h * 0.38) / (h * 0.6);
        const light = Math.max(0, 1 - Math.sqrt(ex * ex + ey * ey));
        if (light <= 0) continue;
        const tw = 0.6 + 0.4 * Math.sin(t * 1.3 + m.s);
        dx.globalAlpha = light * tw * 0.55;
        dx.fillStyle = "#ffe9c8";
        dx.beginPath(); dx.arc(px, py, m.z * 1.1, 0, Math.PI * 2); dx.fill();
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  // ---------- coffee ----------
  // The lamp's reflection drifts very slightly as the surface settles.
  const cc = document.querySelector(".prop--mug .coffee");
  if (cc && cc.getContext) {
    const dpr = Math.min(2, devicePixelRatio || 1);
    const S = 140, R = 67;
    cc.width = cc.height = S * dpr;
    const c = cc.getContext("2d");
    c.scale(dpr, dpr);
    // the still parts are drawn once
    const base = document.createElement("canvas");
    base.width = base.height = S * dpr;
    const bc = base.getContext("2d");
    bc.scale(dpr, dpr); bc.translate(S / 2, S / 2);
    bc.beginPath(); bc.arc(0, 0, R, 0, 6.283); bc.clip();
    const g = bc.createRadialGradient(4, 6, 4, 0, 0, R);
    g.addColorStop(0, "#26130a"); g.addColorStop(0.7, "#190b04"); g.addColorStop(0.93, "#3a1f0e"); g.addColorStop(1, "#6a4120");
    bc.fillStyle = g; bc.fillRect(-R, -R, 2 * R, 2 * R);
    for (let i = 0; i < 34; i++) {
      const a = Math.random() * 6.283, r = R - 2 - Math.random() * 9;
      bc.fillStyle = `rgba(196,150,100,${0.28 + Math.random() * 0.14})`;
      bc.beginPath(); bc.arc(Math.cos(a) * r, Math.sin(a) * r, 0.4 + Math.random() * 1.1, 0, 6.283); bc.fill();
    }
    bc.lineWidth = 3; bc.strokeStyle = "rgba(150,100,55,.45)";
    bc.beginPath(); bc.arc(0, 0, R - 1, 0, 6.283); bc.stroke();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let vis = true;
    new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(cc);
    const t0 = performance.now();
    function draw(now) {
      const t = (now - t0) / 1000;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cc.width, cc.height);
      c.drawImage(base, 0, 0);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.save();
      c.translate(S / 2, S / 2);
      c.beginPath(); c.arc(0, 0, R, 0, 6.283); c.clip();
      const wx = Math.sin(t * 0.6) * 1.4 + Math.sin(t * 1.7) * 0.4, wy = Math.cos(t * 0.47) * 1.1;
      c.translate(-20 + wx, -22 + wy); c.rotate(-0.5); c.scale(1, 0.42);
      const h = c.createRadialGradient(0, 0, 0, 0, 0, 24);
      h.addColorStop(0, "rgba(255,240,214,.5)"); h.addColorStop(0.35, "rgba(255,226,180,.16)"); h.addColorStop(1, "rgba(255,226,180,0)");
      c.fillStyle = h; c.beginPath(); c.arc(0, 0, 24, 0, 6.283); c.fill();
      c.restore();
    }
    let last = 0;
    (function loop(now) {
      // a drift this slow needs no more than 30 frames a second
      if (vis && !window.__pfTurning && now - last > 33) { draw(now); last = now; }
      if (!still) requestAnimationFrame(loop);
    })(t0);
    draw(t0);

    // a thread of steam
    const sc = document.querySelector(".prop--mug .steam"), sx = sc.getContext("2d");
    const wisps = [];
    let ls = performance.now();
    (function steam(now) {
      const dt = Math.min(0.1, (now - ls) / 1000); ls = now;
      if (vis && !still) {
        if (Math.random() < dt * 9) wisps.push({ x: 110 + (Math.random() - 0.5) * 50, y: 250, age: 0, life: 3 + Math.random() * 2, r: 10 + Math.random() * 8, ph: Math.random() * 6 });
        sx.clearRect(0, 0, 220, 300);
        for (let i = wisps.length - 1; i >= 0; i--) {
          const w = wisps[i]; w.age += dt;
          if (w.age > w.life) { wisps.splice(i, 1); continue; }
          const k = w.age / w.life;
          w.y -= 26 * dt; w.x += Math.sin(w.ph + w.age * 1.4) * 9 * dt; w.r += 6 * dt;
          const a = Math.sin(Math.PI * k) * 0.045;
          const gg = sx.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.r);
          gg.addColorStop(0, `rgba(240,236,228,${a})`); gg.addColorStop(1, "rgba(240,236,228,0)");
          sx.fillStyle = gg; sx.beginPath(); sx.arc(w.x, w.y, w.r, 0, 6.283); sx.fill();
        }
      }
      if (!still) requestAnimationFrame(steam);
    })(ls);
  }
})();
