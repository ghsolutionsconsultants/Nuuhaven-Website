// Vector art for the festive layer. Plain SVG strings so the same drawings
// serve the live site (inline, animated with CSS) and the share images.

// A tiny seeded random, so every render of the art is identical.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const f1 = (n: number) => n.toFixed(1);

// ── Father Christmas ─────────────────────────────────────────────────────────
// Front view. viewBox units: feet at y=113, hips at y=92. Parts carry class
// names so CSS can pose them (walk, wave, sit, float, held).
export const SANTA_VIEWBOX = { x: 0, y: -40, w: 100, h: 160, feet: 113, hip: 92 };

// A fluffy fur edge: a row of overlapping puffs along a line.
function fluff(x0: number, x1: number, y: number, r: number, fill: string, wobble = 0.8) {
  const n = Math.max(3, Math.round((x1 - x0) / (r * 1.35)));
  let s = "";
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    s += `<circle cx="${f1(x)}" cy="${f1(y + (i % 2 ? wobble : -wobble))}" r="${r}" fill="${fill}"/>`;
  }
  return s;
}

export const SANTA_SVG = `
<svg class="santa-svg" viewBox="0 -40 100 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="sc-coat" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5b6b"/><stop offset=".45" stop-color="#e02a3d"/><stop offset="1" stop-color="#9c1225"/>
    </linearGradient>
    <linearGradient id="sc-sleeve" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e8384a"/><stop offset="1" stop-color="#a3172a"/>
    </linearGradient>
    <radialGradient id="sc-face" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" stop-color="#ffe3c8"/><stop offset="1" stop-color="#eab08a"/>
    </radialGradient>
    <linearGradient id="sc-fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dbe6f0"/>
    </linearGradient>
    <linearGradient id="sc-gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f2c230"/><stop offset="1" stop-color="#b98a12"/>
    </linearGradient>
    <linearGradient id="sc-boot" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3a3a42"/><stop offset="1" stop-color="#0c0c10"/>
    </linearGradient>
    <radialGradient id="sc-mitt" cx=".35" cy=".3" r=".8">
      <stop offset="0" stop-color="#3fc283"/><stop offset="1" stop-color="#146038"/>
    </radialGradient>
    <linearGradient id="sc-sack" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c79a62"/><stop offset="1" stop-color="#7d5631"/>
    </linearGradient>
  </defs>

  <g class="sc-chute">
    <path d="M24 22 L12 -9 M76 22 L88 -9 M40 -6 L33 20 M60 -6 L67 20" stroke="rgba(110,110,120,.75)" stroke-width="0.8" fill="none"/>
    <path d="M6 -8 Q50 -54 94 -8 Q84 -15 74 -8 Q62 -16 50 -8 Q38 -16 26 -8 Q16 -15 6 -8 Z" fill="#e02a3d"/>
    <path d="M26 -8 Q31 -37 50 -42 Q40 -29 38 -11 Z M74 -8 Q69 -37 50 -42 Q60 -29 62 -11 Z" fill="#ffffff"/>
    <path d="M6 -8 Q50 -54 94 -8" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="1"/>
  </g>

  <ellipse class="sc-shadow" cx="50" cy="115" rx="25" ry="3.8" fill="rgba(0,0,0,.24)"/>

  <g class="sc-leg sc-leg-l">
    <rect x="36.5" y="86" width="12" height="22" rx="4" fill="url(#sc-sleeve)"/>
    <path d="M32 106 h16 a1.4 1.4 0 0 1 1.4 1.4 v5 a2 2 0 0 1 -2 2 h-15 a6 6 0 0 1 -6 -5.4 a3.8 3.8 0 0 1 5.6 -3z" fill="url(#sc-boot)"/>
    <path d="M30 109 q3 -2 7 -2" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none" stroke-linecap="round"/>
    ${fluff(36, 49, 104.5, 2.1, "url(#sc-fur)", 0.5)}
  </g>
  <g class="sc-leg sc-leg-r">
    <rect x="51.5" y="86" width="12" height="22" rx="4" fill="url(#sc-sleeve)"/>
    <path d="M68 106 h-16 a1.4 1.4 0 0 0 -1.4 1.4 v5 a2 2 0 0 0 2 2 h15 a6 6 0 0 0 6 -5.4 a3.8 3.8 0 0 0 -5.6 -3z" fill="url(#sc-boot)"/>
    <path d="M63 107 q3 0 6 2" stroke="rgba(255,255,255,.35)" stroke-width="1" fill="none" stroke-linecap="round"/>
    ${fluff(51, 64, 104.5, 2.1, "url(#sc-fur)", 0.5)}
  </g>

  <g class="sc-body">
    <g class="sc-sack">
      <path d="M17 56 C3 50 2 26 16 18 C26 13 38 20 37 34 C36 44 30 52 17 56 Z" fill="url(#sc-sack)"/>
      <path d="M13 26 q6 -3 12 1 M10 38 q8 4 16 0" stroke="rgba(80,50,20,.45)" stroke-width="1" fill="none"/>
      <rect x="20" y="9" width="9" height="9" rx="1.2" fill="#2fb36f" transform="rotate(-14 24 13)"/>
      <rect x="23.6" y="9" width="2" height="9" fill="#ffd34d" transform="rotate(-14 24 13)"/>
      <path d="M12 22 l-2 -16 q-1 -5 3 -6 q4 0 4 5" stroke="#ffffff" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M12 22 l-2 -16 q-1 -5 3 -6 q4 0 4 5" stroke="#e02a3d" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-dasharray="2 2"/>
      <path d="M14 18 q6 3 14 -1" stroke="#7d5631" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    </g>
    <g class="sc-arm sc-arm-l">
      <path d="M31 51 Q18 60 20.5 75" stroke="url(#sc-sleeve)" stroke-width="12" stroke-linecap="round" fill="none"/>
      ${fluff(14, 27, 74.5, 2.4, "url(#sc-fur)", 0.4)}
      <circle cx="20.5" cy="81" r="6" fill="url(#sc-mitt)"/>
      <ellipse cx="25.6" cy="78.4" rx="2.3" ry="3" fill="url(#sc-mitt)" transform="rotate(-25 25.6 78.4)"/>
    </g>
    <g class="sc-arm sc-arm-r">
      <path d="M69 51 Q82 60 79.5 75" stroke="url(#sc-sleeve)" stroke-width="12" stroke-linecap="round" fill="none"/>
      ${fluff(73, 86, 74.5, 2.4, "url(#sc-fur)", 0.4)}
      <circle cx="79.5" cy="81" r="6" fill="url(#sc-mitt)"/>
      <ellipse cx="74.4" cy="78.4" rx="2.3" ry="3" fill="url(#sc-mitt)" transform="rotate(25 74.4 78.4)"/>
    </g>
    <path d="M26.5 60 Q26 43 50 41 Q74 43 73.5 60 L77.5 91 Q50 100 22.5 91 Z" fill="url(#sc-coat)"/>
    <path d="M62 46 Q72 52 74 72 L76 88 Q70 92 64 93 Q70 70 62 46 Z" fill="rgba(80,0,10,.18)"/>
    <path d="M32 50 Q30 62 30 74" stroke="rgba(255,255,255,.22)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <rect x="46" y="44" width="8" height="48" rx="3.5" fill="url(#sc-fur)"/>
    ${fluff(46.5, 53.5, 50, 1.6, "#ffffff", 0)}
    <path d="M22 90 Q50 99.5 78 90 L78.8 95.5 Q50 105.5 21.2 95.5 Z" fill="url(#sc-fur)"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => { const x = 22 + i * 5.6; const y = 98 + Math.sin((i / 10) * Math.PI) * 6.6; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="url(#sc-fur)"/>`; }).join("")}
    <rect x="24.2" y="69.5" width="51.6" height="8.5" rx="2" fill="#17171c"/>
    <rect x="24.2" y="69.5" width="51.6" height="2" rx="1" fill="rgba(255,255,255,.12)"/>
    <rect x="42.5" y="67.8" width="15" height="12" rx="2.6" fill="url(#sc-gold)"/>
    <rect x="46" y="70.8" width="8" height="6" rx="1.4" fill="#17171c"/>
    <circle cx="44.5" cy="69.6" r=".9" fill="#fffbe0"/>
  </g>

  <g class="sc-head">
    <circle cx="36.2" cy="31.5" r="3.2" fill="#eab08a"/><circle cx="63.8" cy="31.5" r="3.2" fill="#eab08a"/>
    <circle cx="50" cy="31" r="13.8" fill="url(#sc-face)"/>
    <path d="M34.5 30 Q31 50 40 56 Q45 61 50 61.5 Q55 61 60 56 Q69 50 65.5 30 Q60.5 41.5 50 41.5 Q39.5 41.5 34.5 30 Z" fill="url(#sc-fur)"/>
    ${[[37, 45], [40, 51], [45, 56], [50, 58.5], [55, 56], [60, 51], [63, 45], [42, 47], [50, 52], [58, 47]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="url(#sc-fur)"/>`).join("")}
    <path d="M40 49 q2 3 0 6 M50 54 q2 3 0 6 M60 49 q-2 3 0 6 M45 52 q-2 3 0 5 M55 52 q2 3 0 5" stroke="#cfdbe6" stroke-width=".9" fill="none" stroke-linecap="round"/>
    <g class="sc-mouth"><ellipse cx="50" cy="44" rx="3.2" ry="1.7" fill="#7a2230"/><ellipse cx="50" cy="44.8" rx="1.8" ry=".7" fill="#e06a7a"/></g>
    <path d="M50 39 Q45 35 40.5 37.5 Q37 39.5 38.6 42.5 Q40 41 42.5 41.5 Q47 42.8 50 41 Q53 42.8 57.5 41.5 Q60 41 61.4 42.5 Q63 39.5 59.5 37.5 Q55 35 50 39 Z" fill="#ffffff"/>
    <path d="M41 40 q4 -2 8 0 M51 40 q4 -2 8 0" stroke="#d5e0ea" stroke-width=".7" fill="none"/>
    <circle cx="50" cy="36" r="3" fill="#ef8a74"/><circle cx="49" cy="35" r=".9" fill="#ffd2c4"/>
    <circle cx="40.8" cy="35.4" r="3" fill="#ff8f9a" opacity=".55"/>
    <circle cx="59.2" cy="35.4" r="3" fill="#ff8f9a" opacity=".55"/>
    <g class="sc-eyes">
      <ellipse cx="45" cy="30" rx="1.8" ry="2.2" fill="#24242a"/>
      <ellipse cx="55" cy="30" rx="1.8" ry="2.2" fill="#24242a"/>
      <circle cx="45.7" cy="29.2" r=".65" fill="#fff"/><circle cx="55.7" cy="29.2" r=".65" fill="#fff"/>
    </g>
    <g fill="none" stroke="url(#sc-gold)" stroke-width=".95">
      <circle cx="45" cy="30.4" r="3.9"/><circle cx="55" cy="30.4" r="3.9"/>
      <path d="M48.9 30 q1.1 -1 2.2 0"/>
    </g>
    <path d="M41 25.6 q4 -3 7.5 -.4 M51.5 25.2 q3.5 -2.6 7.5 .4" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <g class="sc-hat">
      <path d="M36 23.5 C36.5 8 50 1.5 61.5 3.8 C70.5 5.6 75.5 12.5 77.5 21.5 L71.5 23 C69.8 16.6 66.3 13.8 62 13.4 C64.8 17.2 65.2 21 64.8 23.5 Z" fill="url(#sc-coat)"/>
      <path d="M55 6 C62 7 64 12 62 13.4 C60 10 56 8 50 8 Z" fill="rgba(80,0,10,.25)"/>
      <path d="M41 18 C42 11 47 7 53 5.5" stroke="rgba(255,255,255,.3)" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <rect x="33.5" y="19.4" width="33.5" height="8.2" rx="4.1" fill="url(#sc-fur)"/>
      ${fluff(34.5, 66, 19.8, 2.3, "#ffffff", 0.5)}
      ${fluff(34.5, 66, 27.2, 2.1, "url(#sc-fur)", 0.4)}
      <g class="sc-pom">
        <circle cx="76" cy="24.5" r="5" fill="url(#sc-fur)"/>
        <circle cx="73.4" cy="22.4" r="2.6" fill="#ffffff"/><circle cx="78.6" cy="22.8" r="2.4" fill="#ffffff"/><circle cx="76" cy="27.6" r="2.4" fill="#e9f0f6"/>
      </g>
    </g>
  </g>
</svg>`;

// ── The tree ─────────────────────────────────────────────────────────────────
// Layered boughs with snow on them, tinsel, glowing lights, baubles, candy
// canes, a star with light rays and presents underneath. The CSS lives inside
// the SVG so it also animates when used as an <img>.
export function treeSvg(opts: { id?: string } = {}) {
  const id = opts.id ?? "t";
  const R = rng(7);
  const cx = 110;
  const LIGHTS = ["#ff4d5e", "#ffd34d", "#dfff00", "#7ee0ff", "#ff9ae0", "#ffffff"];
  const BAUBLES: [string, string][] = [["#ff6b7a", "#a3172a"], ["#ffe680", "#c9961a"], ["#7ef0b0", "#13804a"], ["#e8ff6a", "#8aa000"], ["#9fd8ff", "#2a6fb3"], ["#ffb3e6", "#b0337f"]];
  const tiers = [
    { top: 30, bottom: 80, half: 30 },
    { top: 50, bottom: 112, half: 45 },
    { top: 76, bottom: 146, half: 61 },
    { top: 104, bottom: 182, half: 78 },
    { top: 134, bottom: 220, half: 95 },
  ];

  const edge = (t: (typeof tiers)[number], dy = 0) => {
    const n = Math.max(6, Math.round(t.half / 7));
    const pts: [number, number][] = [];
    for (let i = 0; i <= n * 2; i++) {
      const u = i / (n * 2);
      const x = cx - t.half + 2 * t.half * u;
      const droop = Math.sin(Math.PI * u) * 5;
      const y = t.bottom + droop + (i % 2 ? -7 : 0) + dy + (i % 2 ? 0 : (R() - 0.5) * 2);
      pts.push([x, y]);
    }
    return pts;
  };

  let boughs = "";
  let snow = "";
  const tierEdges: [number, number][][] = [];
  for (let i = tiers.length - 1; i >= 0; i--) {
    const t = tiers[i];
    const pts = edge(t);
    tierEdges[i] = pts;
    const h = t.bottom - t.top;
    const left = `Q ${f1(cx - t.half * 0.28)} ${f1(t.top + h * 0.72)} ${f1(pts[0][0])} ${f1(pts[0][1])}`;
    const bottom = pts.slice(1).map(([x, y]) => `L ${f1(x)} ${f1(y)}`).join(" ");
    const right = `Q ${f1(cx + t.half * 0.28)} ${f1(t.top + h * 0.72)} ${cx} ${t.top}`;
    boughs += `<path d="M ${cx} ${t.top} ${left} ${bottom} ${right} Z" fill="url(#${id}-g)"/>`;
    // darker right flank for depth
    boughs += `<path d="M ${cx} ${t.top} Q ${f1(cx + t.half * 0.28)} ${f1(t.top + h * 0.72)} ${f1(cx + t.half)} ${f1(t.bottom)} L ${f1(cx + t.half * 0.35)} ${f1(t.bottom + 2)} Q ${f1(cx + t.half * 0.12)} ${f1(t.top + h * 0.6)} ${cx} ${t.top} Z" fill="rgba(4,40,22,.35)"/>`;
    // needle strokes
    for (let k = 0; k < 4 + i * 2; k++) {
      const u = R();
      const v = 0.35 + R() * 0.55;
      const x = cx + (u - 0.5) * 2 * t.half * v * 0.9;
      const y = t.top + h * v;
      boughs += `<path d="M ${f1(x)} ${f1(y)} l ${f1((x - cx) * 0.06)} 5" stroke="rgba(150,240,180,.35)" stroke-width="1" stroke-linecap="round"/>`;
    }
    // snow on the left shoulder and on a few tips
    // a soft drift of snow on the upper left of each tier
    snow += `<path d="M ${cx - 2} ${t.top + 6} Q ${f1(cx - t.half * 0.16)} ${f1(t.top + h * 0.3)} ${f1(cx - t.half * 0.34)} ${f1(t.top + h * 0.48)}" stroke="#ffffff" stroke-width="${f1(2.2 + i * 0.35)}" stroke-linecap="round" fill="none" opacity=".85"/>`;
    pts.forEach(([x, y], k) => {
      if (k % 2 === 0 && k % 4 === 0 && R() < 0.75) snow += `<ellipse cx="${f1(x)}" cy="${f1(y - 1.2)}" rx="3" ry="1.8" fill="#ffffff"/>`;
    });
    // shadow cast by the tier above onto this one
    if (i > 0) {
      const up = tiers[i - 1];
      const e = edge(up, 0);
      const d = e.map(([x, y], k) => `${k ? "L" : "M"} ${f1(x)} ${f1(y + 6)}`).join(" ") + " " + e.slice().reverse().map(([x, y]) => `L ${f1(x)} ${f1(y - 2)}`).join(" ") + " Z";
      boughs += `<path d="${d}" fill="rgba(3,30,16,.5)"/>`;
    }
  }

  // tinsel and light strings swooping across the tiers
  let tinsel = "";
  let lights = "";
  let n = 0;
  tiers.forEach((t, i) => {
    if (i === 0) return;
    const h = t.bottom - t.top;
    const y0 = t.top + h * 0.5;
    const x0 = cx - t.half * 0.78;
    const x1 = cx + t.half * 0.78;
    const yc = y0 + 16;
    const y1 = y0 - 5;
    const d = `M ${f1(x0)} ${f1(y0)} Q ${cx} ${f1(yc)} ${f1(x1)} ${f1(y1)}`;
    tinsel += `<path d="${d}" stroke="#d9a520" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#fff3b0" stroke-width="1.2" fill="none" stroke-dasharray="1 3" stroke-linecap="round"/>`;
    const count = 3 + i * 2;
    for (let k = 0; k <= count; k++) {
      const u = (k + 0.5) / (count + 1);
      const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1;
      const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * yc + u * u * y1 + 3.5;
      const c = LIGHTS[(k + i * 3) % LIGHTS.length];
      const ci = LIGHTS.indexOf(c);
      lights += `<g class="tl" style="animation-delay:${((n * 0.41) % 2.6).toFixed(2)}s"><circle cx="${f1(x)}" cy="${f1(y)}" r="7" fill="url(#${id}-l${ci})"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.4" fill="${c}"/><circle cx="${f1(x - 0.7)}" cy="${f1(y - 0.8)}" r=".8" fill="#fff"/></g>`;
      n++;
    }
  });

  // baubles, candy canes and little stars
  let baubles = "";
  const spots: [number, number, number][] = [
    [-0.15, 1, 0.82], [0.35, 1, 0.78],
    [-0.5, 2, 0.8], [0.1, 2, 0.86], [0.55, 2, 0.74],
    [-0.55, 3, 0.84], [-0.05, 3, 0.9], [0.45, 3, 0.82],
    [-0.62, 4, 0.82], [-0.22, 4, 0.9], [0.2, 4, 0.86], [0.62, 4, 0.8],
  ];
  spots.forEach(([fx, ti, fy], k) => {
    const t = tiers[ti];
    const x = cx + fx * t.half;
    const y = t.top + (t.bottom - t.top) * fy;
    const r = 4.2 + ti * 0.5;
    if (k === 3 || k === 9) {
      baubles += `<path d="M ${f1(x)} ${f1(y + 9)} v -9 q 0 -4 3.5 -4 q 3.5 0 3.5 4" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M ${f1(x)} ${f1(y + 9)} v -9 q 0 -4 3.5 -4 q 3.5 0 3.5 4" stroke="#e02a3d" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="2.2 2.2"/>`;
      return;
    }
    if (k === 6) {
      baubles += `<path d="M ${f1(x)} ${f1(y - 5)} l 1.6 3.4 3.7 .4 -2.8 2.5 .8 3.7 -3.3 -1.9 -3.3 1.9 .8 -3.7 -2.8 -2.5 3.7 -.4 Z" fill="url(#${id}-gold)"/>`;
      return;
    }
    const b = k % BAUBLES.length;
    baubles += `<g><line x1="${f1(x)}" y1="${f1(y - r - 3)}" x2="${f1(x)}" y2="${f1(y - r)}" stroke="#c9961a" stroke-width=".8"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="url(#${id}-b${b})"/><rect x="${f1(x - 1.6)}" y="${f1(y - r - 1.6)}" width="3.2" height="2.2" rx=".6" fill="url(#${id}-gold)"/><ellipse cx="${f1(x - r * 0.35)}" cy="${f1(y - r * 0.38)}" rx="${f1(r * 0.28)}" ry="${f1(r * 0.18)}" fill="#ffffff" opacity=".75" transform="rotate(-30 ${f1(x - r * 0.35)} ${f1(y - r * 0.38)})"/></g>`;
  });

  // star with light rays
  const sy = 24;
  let rays = "";
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const L = k % 2 ? 22 : 34;
    rays += `<path d="M ${cx} ${sy} L ${f1(cx + Math.cos(a - 0.06) * L)} ${f1(sy + Math.sin(a - 0.06) * L)} L ${f1(cx + Math.cos(a + 0.06) * L)} ${f1(sy + Math.sin(a + 0.06) * L)} Z" fill="url(#${id}-ray)"/>`;
  }
  const star = (r1: number, r2: number) => {
    let d = "";
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const r = k % 2 ? r2 : r1;
      d += `${k ? "L" : "M"} ${f1(cx + Math.cos(a) * r)} ${f1(sy + Math.sin(a) * r)} `;
    }
    return d + "Z";
  };

  // presents: front face, top face, ribbon and bow
  const gift = (x: number, w: number, h: number, c1: string, c2: string, rib: string) => {
    const y = 252 - h;
    const d = 5;
    return `<g>
      <path d="M ${x} ${y} l ${d} -${d} h ${w} l -${d} ${d} Z" fill="${c1}"/>
      <path d="M ${x + w} ${y} l ${d} -${d} v ${h} l -${d} ${d} Z" fill="${c2}" opacity=".9"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="url(#${id}-gf${c1.replace("#", "")})"/>
      <rect x="${x + w / 2 - 2.5}" y="${y}" width="5" height="${h}" fill="${rib}"/>
      <path d="M ${x + w / 2 - 2.5} ${y} l ${d} -${d} h 5 l -${d} ${d} Z" fill="${rib}"/>
      <path d="M ${x + w / 2 + 2} ${y - 3} q -9 -9 -12 -2 q 4 5 12 2 q 9 -9 12 -2 q -4 5 -12 2 Z" fill="${rib}" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>
      <circle cx="${x + w / 2 + 2}" cy="${y - 3}" r="2" fill="${rib}"/>
    </g>`;
  };
  const giftGrads = [["#ff5b6b", "#a3172a"], ["#3cc47e", "#13804a"], ["#ffe27a", "#c9961a"], ["#a98cff", "#5a3bc7"]]
    .map(([a, b]) => `<linearGradient id="${id}-gf${a.replace("#", "")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join("");

  let sparkles = "";
  for (let k = 0; k < 9; k++) {
    const x = 24 + R() * 172;
    const y = 252 + R() * 14;
    sparkles += `<path class="sp" style="animation-delay:${f1(R() * 3)}s" d="M ${f1(x)} ${f1(y - 2.6)} L ${f1(x + 0.6)} ${f1(y - 0.6)} L ${f1(x + 2.6)} ${f1(y)} L ${f1(x + 0.6)} ${f1(y + 0.6)} L ${f1(x)} ${f1(y + 2.6)} L ${f1(x - 0.6)} ${f1(y + 0.6)} L ${f1(x - 2.6)} ${f1(y)} L ${f1(x - 0.6)} ${f1(y - 0.6)} Z" fill="#ffffff"/>`;
  }

  return `<svg viewBox="0 0 220 280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Christmas tree">
  <defs>
    <linearGradient id="${id}-g" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#47d18a"/><stop offset=".45" stop-color="#1f9a5a"/><stop offset="1" stop-color="#0c5a33"/></linearGradient>
    <radialGradient id="${id}-halo" cx=".5" cy=".55" r=".5"><stop offset="0" stop-color="#ffd34d" stop-opacity=".22"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}-ray" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd34d" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#ffcf3a"/><stop offset="1" stop-color="#c48d0e"/></linearGradient>
    <linearGradient id="${id}-trunk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5530"/><stop offset="1" stop-color="#4e2e16"/></linearGradient>
    <radialGradient id="${id}-snow" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfdfee"/></radialGradient>
    ${LIGHTS.map((c, i) => `<radialGradient id="${id}-l${i}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}
    ${BAUBLES.map(([a, b], i) => `<radialGradient id="${id}-b${i}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join("")}
    ${giftGrads}
  </defs>
  <style>
    .tl{animation:${id}tw 2.6s ease-in-out infinite}
    @keyframes ${id}tw{0%,100%{opacity:1}50%{opacity:.3}}
    .st{transform-origin:${cx}px ${sy}px;animation:${id}st 3.4s ease-in-out infinite}
    @keyframes ${id}st{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
    .ry{transform-origin:${cx}px ${sy}px;animation:${id}ry 14s linear infinite}
    @keyframes ${id}ry{to{transform:rotate(360deg)}}
    .sp{animation:${id}sp 3s ease-in-out infinite}
    @keyframes ${id}sp{0%,100%{opacity:0}50%{opacity:1}}
    @media (prefers-reduced-motion: reduce){.tl,.st,.ry,.sp{animation:none}}
  </style>
  <ellipse cx="${cx}" cy="140" rx="120" ry="140" fill="url(#${id}-halo)"/>
  <ellipse cx="${cx}" cy="258" rx="104" ry="14" fill="url(#${id}-snow)"/>
  <ellipse cx="${cx}" cy="252" rx="60" ry="5" fill="rgba(20,40,60,.18)"/>
  <rect x="${cx - 10}" y="210" width="20" height="44" rx="3" fill="url(#${id}-trunk)"/>
  ${boughs}
  ${snow}
  ${tinsel}
  ${baubles}
  ${lights}
  <g class="ry">${rays}</g>
  <circle cx="${cx}" cy="${sy}" r="16" fill="url(#${id}-ray)" opacity=".7"/>
  <path class="st" d="${star(14, 6)}" fill="url(#${id}-gold)" stroke="#fff6c8" stroke-width="1.2" stroke-linejoin="round"/>
  ${gift(28, 34, 26, "#ff5b6b", "#a3172a", "#ffd34d")}
  ${gift(64, 22, 16, "#ffe27a", "#c9961a", "#e02a3d")}
  ${gift(132, 26, 22, "#a98cff", "#5a3bc7", "#dfff00")}
  ${gift(160, 32, 30, "#3cc47e", "#13804a", "#ff5b6b")}
  ${sparkles}
</svg>`;
}

// ── Reindeer-drawn sleigh, flying left to right ─────────────────────────────
// Legs gallop via CSS classes; Rudolph's nose glows.
export const SLEIGH_ASPECT = 92 / 360;

export function sleighSvg(withSanta: boolean) {
  const deer = (x: number, rudolph: boolean, i: number) => `
  <g transform="translate(${x} ${i % 2 ? 3 : 0})">
    <g class="rd-leg rd-a"><path d="M14 38 l-5 13 M40 38 l6 12" stroke="#6b4222" stroke-width="3.4" stroke-linecap="round"/><path d="M7 51 h4 M44 50 h4" stroke="#2a1a0c" stroke-width="3" stroke-linecap="round"/></g>
    <g class="rd-leg rd-b"><path d="M19 38 l-7 12 M35 38 l8 12" stroke="#7d4e29" stroke-width="3.4" stroke-linecap="round"/><path d="M10 50 h4 M41 50 h4" stroke="#2a1a0c" stroke-width="3" stroke-linecap="round"/></g>
    <path d="M7 33 C6 23 17 20 30 21 C41 21 48 25 48 33 C48 40 40 43 27 43 C15 43 7 40 7 33 Z" fill="url(#rd-body)"/>
    <ellipse cx="26" cy="38.5" rx="13" ry="3.8" fill="#e3c39d" opacity=".85"/>
    <path d="M7 29 q-6 -4 -5 2 q2 3 5 1" fill="#ffffff"/>
    <path d="M38 27 C42 19 45 13 49 8 L56 11 C52 16 49 24 47 31 Z" fill="url(#rd-body)"/>
    <ellipse cx="56" cy="9.5" rx="8.6" ry="5.8" fill="url(#rd-body)" transform="rotate(14 56 9.5)"/>
    <ellipse cx="62.6" cy="12" rx="4.2" ry="3.4" fill="#c9966a"/>
    <path d="M51 3.8 q-3.5 -2.6 -5.5 -.4 q2.4 2.6 5.5 1.6" fill="#8a5a30"/>
    <path d="M53 3 C51 -4 47 -8 42 -10 M49 -4 L44 -3 M47.5 -7 L49.5 -12.5 M57 2.5 C58.5 -4 62 -8 66.5 -10 M59 -4 L63.5 -3 M61 -7 L60 -12.5" stroke="#5a3a1c" stroke-width="1.9" stroke-linecap="round" fill="none"/>
    <circle cx="57.6" cy="7.6" r="1.1" fill="#1b1b1f"/><circle cx="57.9" cy="7.3" r=".35" fill="#fff"/>
    ${rudolph ? `<circle class="rd-glow" cx="66" cy="12" r="6" fill="url(#rd-nose)"/><circle class="rd-nose" cx="66" cy="12" r="2.9" fill="#ff2a3d"/><circle cx="65.2" cy="11.2" r=".8" fill="#ffc2c8"/>` : `<circle cx="66" cy="12" r="2" fill="#3a2414"/>`}
    <path d="M38 24 q5 5 10 2" stroke="#d62839" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <circle cx="41" cy="28" r="1.9" fill="url(#rd-gold)"/><circle cx="45" cy="28.6" r="1.9" fill="url(#rd-gold)"/>
    <path d="M14 26 h22" stroke="#d62839" stroke-width="2.6" stroke-linecap="round"/>
  </g>`;
  return `<svg viewBox="0 0 360 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="rd-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b07a45"/><stop offset="1" stop-color="#6e4423"/></linearGradient>
    <radialGradient id="rd-nose" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff5262" stop-opacity=".9"/><stop offset="1" stop-color="#ff2a3d" stop-opacity="0"/></radialGradient>
    <linearGradient id="rd-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#c48d0e"/></linearGradient>
    <linearGradient id="sl-red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff4d5e"/><stop offset=".6" stop-color="#d62839"/><stop offset="1" stop-color="#8e1222"/></linearGradient>
    <linearGradient id="sl-sack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a8f5c"/><stop offset="1" stop-color="#1a4d31"/></linearGradient>
  </defs>
  <path d="M110 50 C150 44 168 34 196 30 M110 50 C175 46 220 38 254 33 M110 50 C200 48 270 40 316 30" stroke="#e8b830" stroke-width="1.3" fill="none" opacity=".9"/>
  ${deer(150, false, 0)}${deer(208, false, 1)}${deer(266, true, 2)}
  <g class="sl-body">
    <path d="M6 82 L98 82 C112 82 120 74 116 64 C113 57 104 58 105 65" stroke="url(#rd-gold)" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M30 70 L26 82 M84 70 L88 82" stroke="url(#rd-gold)" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M30 24 C32 6 52 2 60 12 C66 3 80 6 80 22 L82 40 L34 40 Z" fill="url(#sl-sack)"/>
    <rect x="40" y="10" width="12" height="11" rx="1.6" fill="#ffd34d" transform="rotate(-10 46 15)"/><rect x="44.8" y="10" width="2.4" height="11" fill="#d62839" transform="rotate(-10 46 15)"/>
    <rect x="58" y="6" width="11" height="13" rx="1.6" fill="#dfff00" transform="rotate(8 63 12)"/><rect x="62.4" y="6" width="2.2" height="13" fill="#1f7a4d" transform="rotate(8 63 12)"/>
    <path d="M70 18 l2 -14 q1 -4 4 -3 q3 1 2 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M70 18 l2 -14 q1 -4 4 -3 q3 1 2 5" stroke="#e02a3d" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-dasharray="2 2"/>
    <path d="M12 30 C8 44 12 64 28 72 L92 72 C106 72 114 62 112 50 C110 42 102 40 98 47 C94 55 86 57 78 55 L44 55 C32 51 26 36 12 30 Z" fill="url(#sl-red)"/>
    <path d="M12 30 C26 36 32 51 44 55 L78 55 C86 57 94 55 98 47 C102 40 110 42 112 50" stroke="url(#rd-gold)" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M28 72 L92 72" stroke="url(#rd-gold)" stroke-width="2.2"/>
    <path d="M40 66 c-6 0 -8 -8 -2 -9 c5 -1 6 5 2 6 M60 64 h18 M58 68 h22" stroke="#ffd34d" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M18 40 C20 52 26 62 34 66" stroke="rgba(255,255,255,.28)" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${withSanta ? `<g class="sl-santa">
      <path d="M78 54 q0 -16 12 -16 q12 0 12 16 z" fill="#d62839"/>
      <path d="M90 38 v16" stroke="#ffffff" stroke-width="3"/>
      <circle cx="90" cy="29" r="7.4" fill="#f6cfae"/>
      <path d="M82.6 30 q0 13 7.4 14 q7.4 -1 7.4 -14 q-3.4 4.4 -7.4 4.4 q-4 0 -7.4 -4.4z" fill="#ffffff"/>
      <path d="M86 32 q4 -2.4 8 0" stroke="#ffffff" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <circle cx="90" cy="30.6" r="1.6" fill="#ef8a74"/>
      <circle cx="87.4" cy="27.6" r=".9" fill="#24242a"/><circle cx="92.6" cy="27.6" r=".9" fill="#24242a"/>
      <path d="M82.4 25 q1.6 -12 13.6 -9.4 l-2 7.6z" fill="#d62839"/><rect x="82" y="23" width="16" height="4.2" rx="2.1" fill="#ffffff"/><circle cx="96.4" cy="15.4" r="2.6" fill="#ffffff"/>
      <path d="M100 44 q8 -12 10 -18" stroke="#d62839" stroke-width="4.4" stroke-linecap="round"/><circle cx="110.6" cy="24.6" r="3" fill="#1f9e6e"/>
    </g>` : ""}
  </g>
</svg>`;
}

export const GIFT_SVG = `
<svg viewBox="0 0 60 92" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <linearGradient id="gf-box" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5b6b"/><stop offset="1" stop-color="#a3172a"/></linearGradient>
    <linearGradient id="gf-lid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a88"/><stop offset="1" stop-color="#d62839"/></linearGradient>
  </defs>
  <g class="gift-chute">
    <path d="M10 26 L30 58 M50 26 L30 58 M22 22 L30 58 M38 22 L30 58" stroke="rgba(130,130,130,.7)" stroke-width=".8"/>
    <path d="M3 26 Q30 -7 57 26 Q50 20 43 26 Q36.5 19 30 26 Q23.5 19 17 26 Q10 20 3 26Z" fill="#1f9e6e"/>
    <path d="M17 26 Q21 6 30 1 Q26 13 24 24Z M43 26 Q39 6 30 1 Q34 13 36 24Z" fill="#fff"/>
  </g>
  <g class="gift-box">
    <rect x="12" y="62" width="36" height="28" rx="3" fill="url(#gf-box)"/>
    <rect x="9" y="56" width="42" height="9" rx="2" fill="url(#gf-lid)"/>
    <rect x="27" y="56" width="6" height="34" fill="#ffd34d"/>
    <path d="M30 56 q-12 -12 -15 -3 q5 5 15 3 q12 -12 15 -3 q-5 5 -15 3z" fill="#ffd34d" stroke="rgba(0,0,0,.15)" stroke-width=".6"/>
    <circle cx="30" cy="56" r="2.4" fill="#f2c230"/>
    <path d="M15 66 v18" stroke="rgba(255,255,255,.3)" stroke-width="2" stroke-linecap="round"/>
  </g>
</svg>`;

// ── Festive logo dressing ────────────────────────────────────────────────────
// Drawn in the logo's own pixel space (logo-transparent.png is 4521 × 1644):
// a Santa hat on the N, snow resting on the arc and fairy lights along it.
export function logoDressingSvg() {
  const W = 4521, H = 1644;
  const acx = 2216, acy = 1063, ar = 872;
  // snow on the crown of the arc
  let top = "", under = "";
  const a0 = -Math.PI * 0.74, a1 = -Math.PI * 0.26;
  const steps = 26;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const bump = Math.sin(((i / steps) * Math.PI)) * 70 + (i % 2 ? 22 : 0) + 18;
    top += `${i ? "L" : "M"} ${f1(acx + Math.cos(a) * (ar + bump))} ${f1(acy + Math.sin(a) * (ar + bump))} `;
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps;
    under += `L ${f1(acx + Math.cos(a) * (ar - 14))} ${f1(acy + Math.sin(a) * (ar - 14))} `;
  }
  // fairy lights hanging off the arc
  const cols = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0"];
  let bulbs = "";
  const nb = 9;
  for (let i = 0; i < nb; i++) {
    const a = -Math.PI * 0.95 + (Math.PI * 0.9 * (i + 0.5)) / nb;
    if (a > a0 - 0.06 && a < a1 + 0.06) continue; // the snow covers the crown
    const x = acx + Math.cos(a) * (ar + 46);
    const y = acy + Math.sin(a) * (ar + 46);
    const c = cols[i % cols.length];
    const rot = (a * 180) / Math.PI + 90;
    bulbs += `<g class="lb" style="animation-delay:${(i * 0.37).toFixed(2)}s" transform="rotate(${f1(rot)} ${f1(x)} ${f1(y)})"><circle cx="${f1(x)}" cy="${f1(y)}" r="120" fill="url(#lg-glow${i % cols.length})"/><rect x="${f1(x - 22)}" y="${f1(y + 18)}" width="44" height="34" rx="8" fill="#2a2a2a"/><ellipse cx="${f1(x)}" cy="${f1(y - 34)}" rx="38" ry="56" fill="${c}"/></g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="lg-hat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5b6b"/><stop offset="1" stop-color="#9c1225"/></linearGradient>
    <linearGradient id="lg-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8e4ef"/></linearGradient>
    ${cols.map((c, i) => `<radialGradient id="lg-glow${i}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join("")}
  </defs>
  <style>.lb{animation:lgtw 2.6s ease-in-out infinite}@keyframes lgtw{0%,100%{opacity:1}50%{opacity:.35}}@media (prefers-reduced-motion: reduce){.lb{animation:none}}</style>
  <path d="M ${f1(acx + Math.cos(-Math.PI * 0.95) * (ar + 10))} ${f1(acy + Math.sin(-Math.PI * 0.95) * (ar + 10))} A ${ar + 10} ${ar + 10} 0 0 1 ${f1(acx + Math.cos(-Math.PI * 0.05) * (ar + 10))} ${f1(acy + Math.sin(-Math.PI * 0.05) * (ar + 10))}" stroke="#1d3b2a" stroke-width="14" fill="none" opacity=".9"/>
  ${bulbs}
  <path d="${top} ${under} Z" fill="url(#lg-fur)"/>
  <path d="${top}" fill="none" stroke="#ffffff" stroke-width="10" stroke-linejoin="round"/>
  <g transform="translate(40 392) scale(.78) rotate(-14 330 700)">
    <path d="M70 720 C80 470 270 300 470 300 C600 302 690 400 720 560 L630 590 C610 480 560 420 500 410 C540 510 545 630 530 720 Z" fill="url(#lg-hat)"/>
    <path d="M150 560 C200 430 300 360 420 340" stroke="rgba(255,255,255,.28)" stroke-width="26" fill="none" stroke-linecap="round"/>
    <rect x="40" y="660" width="560" height="140" rx="70" fill="url(#lg-fur)"/>
    ${[60, 130, 200, 270, 340, 410, 480, 550].map((x, k) => `<circle cx="${x + 20}" cy="${k % 2 ? 668 : 656}" r="40" fill="#ffffff"/>`).join("")}
    <circle cx="690" cy="600" r="88" fill="url(#lg-fur)"/>
    <circle cx="650" cy="565" r="46" fill="#ffffff"/><circle cx="730" cy="570" r="40" fill="#ffffff"/>
  </g>
</svg>`;
}
