// The action cut of the 2027 New Business Owner campaign: 60 s, 4K, edited
// like a creator's reel (CapCut-style velocity zooms, whip and zoom-blur
// transitions, RGB split, strobe, word-pop captions) over an original
// South African house score (sahouse.js). 120 BPM: one beat is exactly 15
// frames and 30 bars are 60 s, so every cut, punch and flash sits on the beat.
//
//   node --experimental-strip-types scripts/video/action.mjs out.mp4 [--scale 2] [--shots DIR] [--preview 6.5,12] [--encode-only] [--vertical]
// --vertical renders a 1080x1920 Instagram Reel, keeping copy clear of the
// Reels interface (profile bar at the top, caption and buttons at the bottom).
// Needs the built site served at http://localhost:3031 (it reads /images and
// writes its working files under out/__video and out/__frames2, so don't
// rebuild while it runs). --shots points at captures from capture-sites.mjs.
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { SANTA_SVG, sleighSvg } from "../../components/festive/art.ts";
import { PRODUCTS } from "../../lib/pricing.ts";
import { CAMPAIGN } from "../../lib/campaign.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT = path.join(ROOT, "out");
const args = process.argv.slice(2);
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const target = path.resolve(args.find((a) => a.endsWith(".mp4")) || path.join(ROOT, "nuuhaven-2027-action.mp4"));
const VERTICAL = args.includes("--vertical");
const FPS = 30, W = VERTICAL ? 1080 : 1920, H = VERTICAL ? 1920 : 1080;
const BEAT = 0.5, BAR = BEAT * 4;
const DURATION = 30 * BAR;
const SCALE = Number(val("--scale", VERTICAL ? 1 : 2));
const FRAMES = Number(val("--frames", Math.round(DURATION * FPS)));
const SHOTS = val("--shots", null);
const BASE = "http://localhost:3031";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const VDIR = path.join(OUT, "__video");
fs.mkdirSync(path.join(VDIR, "shots"), { recursive: true });
for (const f of ["encode-av.html", "mux.js"]) fs.copyFileSync(path.join(HERE, f), path.join(VDIR, f));
fs.copyFileSync(path.join(HERE, "sahouse.js"), path.join(VDIR, "soundtrack.js"));

const SITES = [
  ["consoledealers", "Console Dealers", "Gaming marketplace"],
  ["zante", "Zante Beauty", "Online hair store"],
  ["nucleus", "Nucleus Systems", "Digital trust assurance"],
  ["45one", "45one", "Football content"],
  ["drnontu", "Dr Nontu", "Medical practice"],
  ["omn", "Outdoor Movie Nights", "Events"],
  ["hlophe", "Hlophe Outdoor Media", "Township advertising"],
  ["lona", "Lona Premium Shuttles", "Premium transport"],
  ["cta", "Code Trust Assurance", "Software assurance"],
  ["dtff", "Digital Trust Futures", "Non-profit"],
];
const shot = (id, kind) => {
  if (SHOTS && fs.existsSync(path.join(SHOTS, `${id}-${kind}.jpg`))) {
    fs.copyFileSync(path.join(SHOTS, `${id}-${kind}.jpg`), path.join(VDIR, "shots", `${id}-${kind}.jpg`));
    return `${BASE}/__video/shots/${id}-${kind}.jpg`;
  }
  return `${BASE}/images/work/${id}.jpg`;
};

const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const R = (n) => "R" + Math.round(n).toLocaleString("en-US");
const F = (n) => R(n * (1 - CAMPAIGN.discount));
let seed = 11;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const f2 = (n) => n.toFixed(2);
const s3 = (n) => n.toFixed(3);
const at = (bar, beat = 0) => (bar * 4 + beat) * BEAT;

// ── Edit decision list: every punch, strobe and glitch on the grid ──
const SHAKES = [
  [at(2), "M"], [at(2, 1), "M"], [at(2, 2), "M"], [at(2, 3), "B"],
  [at(3), "M"], [at(3, 1), "M"], [at(3, 2), "B"], [at(4), "X"],
  [at(4, 1), "S"], [at(4, 2), "S"], [at(4, 3), "S"], [at(7), "M"], [at(8), "B"], [at(8, 1), "M"],
  [at(9, 1), "X"], [at(10), "M"], [at(10, 1), "M"], [at(10, 2), "M"], [at(12), "M"], [at(15), "S"],
  [at(16), "X"], ...Array.from({ length: 9 }, (_, i) => [at(16, 2 * (i + 1)), "S"]), [at(21, 1), "X"],
  [at(23), "M"], [at(23, 1), "M"], [at(23, 2), "M"], [at(23, 3), "X"], [at(24), "B"], [at(25), "X"], [at(29), "X"],
];
const FLASHES = [
  [at(2), 0.5], [at(2, 1), 0.5], [at(2, 2), 0.5], [at(2, 3), 0.7], [at(3), 0.4], [at(3, 1), 0.4], [at(3, 2), 0.5],
  [at(4), 1], [at(8), 0.7], [at(9, 1), 0.9], [at(16), 0.9], [at(21, 1), 0.8], [at(23, 3), 1], [at(25), 0.9], [at(29), 1],
  ...Array.from({ length: 9 }, (_, i) => [at(16, 2 * (i + 1)), 0.25]),
];
const GLITCHES = [at(2) - 0.12, at(3) - 0.1, at(7) - 0.1, at(9) - 0.12, at(10), at(10, 1), at(10, 2), at(12) - 0.1, at(15) - 0.1, at(23) - 0.14, at(25) - 0.12, at(18, 2), at(19, 2)];
const BURNS = [at(4), at(7), at(9, 1), at(16), at(24), at(25)];
const PULSES = [[at(4), 44], [at(16), 27], [at(24), 20]];
const SPEED = [at(3, 3), at(4), at(23, 3)];

const shakeAnim = SHAKES.map(([t, k]) => `shake${k} ${k === "X" ? 0.62 : k === "B" ? 0.5 : 0.4}s cubic-bezier(.2,.8,.3,1) ${s3(t)}s`).join(",");
const pulseAnim = PULSES.map(([t, n]) => `pulse ${s3(BEAT)}s ease-out ${s3(t)}s ${n}`).join(",");
const flashAnim = FLASHES.map(([t, o]) => `flash${Math.round(o * 10)} ${o >= 0.8 ? 0.5 : 0.28}s ease-out ${s3(t)}s`).join(",");
const flashKeys = [...new Set(FLASHES.map(([, o]) => Math.round(o * 10)))].map((k) => `@keyframes flash${k}{0%{opacity:${k / 10}}100%{opacity:0}}`).join("");
const glitchAnim = (d) => GLITCHES.map((t) => `glit .26s steps(3,end) ${s3(t + d)}s`).join(",");
const rgbAnim = GLITCHES.concat(SHAKES.filter(([, k]) => k === "X").map(([t]) => t)).map((t) => `rgb .3s linear ${s3(t)}s`).join(",");
const burnAnim = BURNS.map((t) => `burn .9s ease-out ${s3(t - 0.05)}s`).join(",");
const speedAnim = SPEED.map((t) => `speed .62s ease-out ${s3(t)}s`).join(",");

const slices = Array.from({ length: 10 }, (_, i) => {
  const top = rnd() * 96, h = 0.4 + rnd() * 3.2, x = (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 140);
  const col = ["rgba(255,0,90,.4)", "rgba(0,240,255,.35)", "rgba(223,255,0,.35)", "rgba(255,255,255,.25)"][i % 4];
  return `<i style="top:${f2(top)}%;height:${f2(h)}%;--x:${f2(x)}px;background:${col};animation:${glitchAnim(rnd() * 0.04)}"></i>`;
}).join("");

const flakes = (n, big) => Array.from({ length: n }, () => {
  const s = big ? 18 + rnd() * 26 : rnd() < 0.85 ? 3 + rnd() * 5 : 8 + rnd() * 6;
  const dur = big ? 5 + rnd() * 3 : 7 + rnd() * 8;
  return `<i class="fl" style="left:${f2(rnd() * 100)}%;width:${f2(s)}px;height:${f2(s)}px;opacity:${big ? 0.35 : f2(0.45 + rnd() * 0.45)};${big ? "filter:blur(6px);" : s > 7 ? "filter:blur(1.5px);" : ""}animation-duration:${f2(dur)}s,${f2(3 + rnd() * 3)}s;animation-delay:-${f2(rnd() * dur)}s,-${f2(rnd() * 3)}s"></i>`;
}).join("");
// Positions below are authored on the 1920x1080 frame and scaled to the output frame.
const sx = (x) => f2((x * W) / 1920), sy = (y) => f2((y * H) / 1080);
const fireworks = (cx, cy, t, n, hue) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 360 + rnd() * 8, d = 200 + rnd() * 180;
  return `<i class="fw" style="left:${sx(cx)}px;top:${sy(cy)}px;--a:${f2(a)}deg;--d:${f2(d)}px;--c:${hue};animation-delay:${s3(t)}s"></i>`;
}).join("");
const confetti = (t, n, cx = 960, cy = 540) => Array.from({ length: n }, () => {
  const a = rnd() * 360, d = 300 + rnd() * 700, c = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0", "#dfff00", "#fff"][Math.floor(rnd() * 7)];
  return `<i class="cf" style="left:${sx(cx)}px;top:${sy(cy)}px;--a:${f2(a)}deg;--d:${f2(d)}px;--r:${f2(rnd() * 900 - 450)}deg;background:${c};width:${f2(10 + rnd() * 14)}px;height:${f2(6 + rnd() * 8)}px;animation-delay:${s3(t + rnd() * 0.06)}s;animation-duration:${f2(1.6 + rnd() * 0.9)}s"></i>`;
}).join("");
const garland = (() => {
  const span = 120, cols = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0", "#dfff00"];
  let d = "", bulbs = "", n = 0;
  for (let i = 0; i <= W / span; i++) {
    const x0 = i * span;
    d += `M${x0} 2 Q${x0 + span / 2} 30 ${x0 + span} 2 `;
    for (const u of [0.25, 0.5, 0.75]) {
      const x = x0 + span * u, y = 2 + 2 * (1 - u) * u * 28, c = cols[n % 6];
      bulbs += `<g class="gb" style="animation-delay:-${f2((n * 0.37) % 2.4)}s"><circle cx="${x}" cy="${y + 11}" r="12" fill="${c}" opacity=".3"/><rect x="${x - 2.5}" y="${y}" width="5" height="5" rx="1" fill="#222"/><ellipse cx="${x}" cy="${y + 12}" rx="4.6" ry="7" fill="${c}"/></g>`;
      n++;
    }
  }
  return `<svg class="garland" viewBox="0 0 ${W} 50" width="${W}" height="50"><path d="${d}" stroke="#1d3b2a" stroke-width="2" fill="none"/>${bulbs}</svg>`;
})();
const logo = (w, extra = "") => `<div class="logo" style="width:${w}px;${extra}"><img src="${BASE}/images/brand/logo-clean-transparent.png"><img src="${BASE}/images/festive/logo-festive.svg"></div>`;
// Word-by-word pop captions, the way creators caption a reel.
const caption = (words, t0, step, cls = "") => `<div class="cap ${cls}">${words.map(([w, k], i) => (w === "/" ? "<br>" : `<span class="w ${k || ""}" style="animation-delay:${s3(t0 + i * step)}s">${w}</span>`)).join(" ")}</div>`;

const priceRows = [
  ["Essential website", "essential"], ["Professional website", "multi"], ["Enterprise website", "enterprise", "+"],
  ["Brand identity pack", "brand-basic"], ["LinkedIn page management", "linkedin"],
].map(([t, id, plus = ""], i) => {
  const p = P[id], mo = p.monthly ? "<small>/mo</small>" : plus, d = at(12, 1 + i);
  return `<div class="row" style="animation-delay:${s3(d)}s"><span class="rn">${t}</span><span class="rp"><b class="old" style="animation-delay:${s3(d + BEAT / 2)}s">${R(p.min)}${mo}</b><b class="new" style="animation-delay:${s3(d + BEAT / 2)}s">${F(p.min)}${mo}</b></span></div>`;
}).join("");

const WHIPS = ["whipL", "zoomIn", "whipR", "spinIn", "dropIn", "whipL", "zoomOut", "whipR", "spinIn", "zoomIn"];
const montage = SITES.map(([id, name, kind], i) => {
  const t = at(16, 2 * i);
  return `<div class="cut" style="animation-delay:${s3(t)}s"><div class="inner" style="animation:${WHIPS[i]} .18s cubic-bezier(.2,.9,.3,1) ${s3(t)}s both,drift ${s3(BEAT * 2)}s linear ${s3(t)}s both">
    <div class="laptop"><div class="lscreen"><img src="${shot(id, "desktop")}"></div><div class="lbase"></div></div>
    <div class="phone" style="--pr:${i % 2 ? -5 : 5}deg"><div class="pscreen"><img src="${shot(id, "phone")}"></div></div></div>
    <div class="idx">${String(i + 1).padStart(2, "0")}<small>/10</small></div>
    <div class="cap lbl"><span class="w" style="animation-delay:${s3(t + 0.04)}s">${name}</span><br><span class="w tag" style="animation-delay:${s3(t + 0.12)}s">${kind}</span></div></div>`;
}).join("");
const wallTiles = Array.from({ length: 36 }, (_, i) => `<img src="${shot(SITES[(i * 3) % 10][0], "desktop")}">`).join("");


// Phone layout for --vertical: content sits between y≈240 and y≈1480, clear of
// the Reels profile bar, caption and buttons.
const REEL_CSS = `
#s0 .rec{top:250px}
#s0 .cap{top:640px;font-size:92px;padding:0 70px}
.word b{font-size:150px;text-align:center;padding:0 50px}
.num{font-size:560px}
.fly{font-size:240px}
#s3 .logo{width:960px!important}
.sl1{top:330px}.sl2{top:270px}
#s4 .treeimg{left:0;right:0;top:auto;width:auto;height:60%;-webkit-mask-image:linear-gradient(180deg,transparent,#000 32%)}
#s4 .cap.a{left:70px;top:300px;font-size:90px;width:940px}
#s4 .gifts h1{font-size:170px;padding:0 50px}
.giftwrap{top:1020px}
@keyframes gshift{from{transform:scale(1.1)}to{transform:translate(0,300px) scale(.55)}}
.rays{top:1000px}
.big10{top:300px}
@keyframes gshift2{to{transform:translate(0,-40px) scale(.72)}}
.big10 b{font-size:320px}
.cards{left:80px;right:80px;top:680px}
.card{width:auto;grid-template-columns:230px 1fr;padding:26px 34px}
.card b{font-size:84px}.card span{font-size:36px}.card small{font-size:23px}
#s6{align-content:center;gap:30px;padding:250px 0 440px}
#s6 h2{font-size:80px;text-align:center}
.head{flex-direction:column;gap:26px}
.badge{font-size:44px;padding:16px 28px}
.list{width:980px;padding:6px 48px}
.row{grid-template-columns:1fr;row-gap:4px;font-size:46px;padding:18px 0}
.rp{grid-template-columns:auto auto;justify-content:start;column-gap:34px;height:76px}.rp b{line-height:76px}
.old{justify-self:start;font-size:44px}.new{font-size:72px}
.count{font-size:360px}
#s7 .cap{font-size:72px;padding:0 60px}
.laptop{left:60px;top:300px;width:960px}
.lbase{margin:0 -40px}
.phone{left:620px;top:640px;width:360px}
.idx{right:70px;top:240px;font-size:72px}
.cap.lbl{left:70px;bottom:440px;font-size:64px}
.wall{width:2200px;margin-left:-1100px;margin-top:-1590px;grid-template-columns:repeat(4,1fr)}
#s9 h2{font-size:160px}
#s9 .cap{font-size:58px;padding:0 60px}
#s10 h2{font-size:104px;padding:0 50px}
#s10 h2 .huge{font-size:1.6em}
.ticker{height:84px;font-size:42px}.ticker.t1{top:250px}.ticker.t2{bottom:440px}
#s11{gap:28px;padding:0 60px}
#s11 h2{font-size:84px}
#s11 .url{font-size:76px}
.chips{flex-direction:column;align-items:center;gap:16px}.chip{font-size:34px}
.legal{bottom:440px;padding:0 80px;font-size:22px}
.santa{right:50px;bottom:1440px;width:180px}
`;
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&family=Instrument+Serif:ital@0;1&display=block" rel="stylesheet">
<style>
@property --n { syntax: '<integer>'; initial-value: 0; inherits: false; }
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;color:#fff;font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.stage{position:absolute;inset:0;overflow:hidden;filter:contrast(1.08) saturate(1.18)}
.rgbw{position:absolute;inset:0;animation:${rgbAnim}}
@keyframes rgb{0%,100%{filter:none}15%,75%{filter:drop-shadow(12px 0 0 rgba(255,0,70,.8)) drop-shadow(-12px 0 0 rgba(0,235,255,.8))}}
.cam{position:absolute;inset:0;animation:${shakeAnim}}
.pulse{position:absolute;inset:0;animation:${pulseAnim}}
.hand{position:absolute;inset:0;animation:hand 2.9s ease-in-out infinite}
@keyframes hand{0%,100%{transform:translate(0,0) rotate(0)}25%{transform:translate(4px,-3px) rotate(.12deg)}50%{transform:translate(-3px,4px) rotate(-.1deg)}75%{transform:translate(-4px,-2px) rotate(.1deg)}}
@keyframes pulse{0%{transform:scale(1.018)}100%{transform:scale(1)}}
@keyframes shakeS{0%{transform:scale(1.03) translate(6px,-4px)}30%{transform:scale(1.015) translate(-4px,3px)}60%{transform:translate(2px,-1px)}100%{transform:none}}
@keyframes shakeM{0%{transform:scale(1.07) translate(12px,-9px) rotate(.4deg)}20%{transform:scale(1.04) translate(-10px,7px) rotate(-.3deg)}45%{transform:scale(1.02) translate(6px,-4px)}70%{transform:translate(-3px,2px)}100%{transform:none}}
@keyframes shakeB{0%{transform:scale(1.12) translate(20px,-14px) rotate(.7deg)}15%{transform:scale(1.07) translate(-18px,12px) rotate(-.6deg)}35%{transform:scale(1.04) translate(11px,-8px) rotate(.3deg)}60%{transform:scale(1.01) translate(-5px,3px)}100%{transform:none}}
@keyframes shakeX{0%{transform:scale(1.2) translate(30px,-20px) rotate(1.2deg)}10%{transform:scale(1.12) translate(-28px,18px) rotate(-1deg)}25%{transform:scale(1.07) translate(18px,-12px) rotate(.6deg)}45%{transform:scale(1.03) translate(-9px,6px) rotate(-.3deg)}70%{transform:translate(4px,-2px)}100%{transform:none}}
.serif{font-family:'Instrument Serif',serif;font-weight:400;font-style:italic}
.night{position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 120%,rgba(31,122,77,.4),transparent 70%),radial-gradient(60% 60% at 85% -10%,rgba(214,40,57,.32),transparent 65%),linear-gradient(180deg,#040a14,#020403 60%,#04100a)}
.fl{position:absolute;top:-40px;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 42%,rgba(255,255,255,0) 70%);animation:fall linear infinite,sway ease-in-out infinite alternate}
@keyframes fall{from{transform:translateY(-60px)}to{transform:translateY(${H + 80}px)}}
@keyframes sway{from{margin-left:-16px}to{margin-left:16px}}
.fg .fl{animation-name:fallfast,sway}
@keyframes fallfast{from{transform:translateY(-80px) scale(1)}to{transform:translateY(${H + 120}px) scale(1.2)}}
.grain{position:absolute;inset:-100px;opacity:.09;mix-blend-mode:overlay;background-size:256px 256px;animation:grain .5s steps(6) infinite}
@keyframes grain{0%{transform:translate(0,0)}20%{transform:translate(-37px,21px)}40%{transform:translate(28px,-44px)}60%{transform:translate(-51px,-12px)}80%{transform:translate(43px,38px)}100%{transform:translate(0,0)}}
.vig{position:absolute;inset:0;background:radial-gradient(80% 80% at 50% 50%,transparent 58%,rgba(0,0,0,.65))}
.flash{position:absolute;inset:0;background:#fff;opacity:0;animation:${flashAnim}}
${flashKeys}
.gl{position:absolute;inset:0;pointer-events:none}.gl i{position:absolute;left:-5%;width:110%;mix-blend-mode:screen;opacity:0}
@keyframes glit{0%{opacity:1;transform:translateX(var(--x))}33%{opacity:1;transform:translateX(calc(var(--x) * -1.5))}66%{opacity:1;transform:translateX(calc(var(--x) * .7))}100%{opacity:0;transform:none}}
.burn{position:absolute;inset:-20%;background:radial-gradient(35% 45% at 18% 30%,rgba(255,130,40,.95),transparent 62%),radial-gradient(30% 40% at 86% 72%,rgba(255,40,100,.85),transparent 60%),radial-gradient(25% 30% at 60% 10%,rgba(255,220,120,.7),transparent 60%);mix-blend-mode:screen;opacity:0;animation:${burnAnim}}
@keyframes burn{0%{opacity:0;transform:translateX(-12%) scale(1.1)}20%{opacity:.9}100%{opacity:0;transform:translateX(12%) scale(1)}}
.speed{position:absolute;inset:-60%;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.95) 0 .5deg,transparent .5deg 5deg);-webkit-mask-image:radial-gradient(circle,transparent 14%,#000 48%);opacity:0;animation:${speedAnim}}
@keyframes speed{0%{opacity:0;transform:scale(2) rotate(0)}15%{opacity:.85}100%{opacity:0;transform:scale(1) rotate(10deg)}}
.garland{position:absolute;left:0;top:0;z-index:1;opacity:0;animation:fin .3s ease ${s3(at(4))}s both}
.gb{animation:gb .5333s steps(2,end) infinite}
@keyframes gb{0%,100%{opacity:1}50%{opacity:.4}}
.sc{position:absolute;inset:0;opacity:0;animation:var(--in,fin) .2s cubic-bezier(.2,.9,.3,1) var(--a) both,var(--out,fout) .2s ease-in var(--b) forwards}
.sc.hard{animation:fin .01s linear var(--a) both,fout .01s linear var(--b) forwards}
@keyframes fin{from{opacity:0}to{opacity:1}}
@keyframes fout{from{opacity:1}to{opacity:0}}
@keyframes zin{from{opacity:0;transform:scale(1.8);filter:blur(24px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes zout{from{opacity:1;transform:none;filter:blur(0)}to{opacity:0;transform:scale(1.9);filter:blur(26px)}}
@keyframes spin{from{opacity:0;transform:rotate(-28deg) scale(1.7);filter:blur(24px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes wout{from{opacity:1;transform:none;filter:blur(0)}to{opacity:0;transform:translateX(-900px) skewX(14deg);filter:blur(30px)}}
@keyframes win{from{opacity:0;transform:translateX(900px) skewX(-14deg);filter:blur(30px)}to{opacity:1;transform:none;filter:blur(0)}}
.up{opacity:0;animation:up .7s cubic-bezier(.16,1,.3,1) both}
@keyframes up{from{opacity:0;transform:translateY(46px);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
.slam{opacity:0;display:block;animation:slam .4s cubic-bezier(.2,1.4,.4,1) both}
@keyframes slam{0%{opacity:0;transform:scale(2.2);filter:blur(20px)}50%{opacity:1}100%{opacity:1;transform:none;filter:blur(0)}}
.cap{font-weight:900;letter-spacing:-.02em;line-height:1.12;color:#fff;text-shadow:5px 5px 0 #000,-5px 5px 0 #000,5px -5px 0 #000,-5px -5px 0 #000,0 6px 0 #000,0 -6px 0 #000,6px 0 0 #000,-6px 0 0 #000,0 14px 22px rgba(0,0,0,.55)}
.cap .w{display:inline-block;opacity:0;animation:pop .24s cubic-bezier(.2,1.6,.4,1) both}
@keyframes pop{0%{opacity:0;transform:scale(.3) translateY(24px)}60%{opacity:1;transform:scale(1.18) rotate(var(--wr,0deg))}100%{opacity:1;transform:rotate(var(--wr,0deg))}}
.cap .hl{color:#dfff00;--wr:-3deg}.cap .gd{color:#ffd34d;--wr:2deg}.cap .rd{color:#ff5a6a;--wr:-2deg}
.logo{position:relative;aspect-ratio:4521/1644}.logo img{position:absolute;inset:0;width:100%;height:100%}
.eyebrow{display:inline-flex;gap:12px;align-items:center;font-family:'Geist Mono';font-size:24px;letter-spacing:.22em;text-transform:uppercase;color:#ffd34d;padding:12px 24px;border-radius:999px;background:rgba(245,197,66,.1);border:1px solid rgba(245,197,66,.4)}
.shock{position:absolute;left:50%;top:50%;width:420px;height:420px;margin:-210px;border-radius:50%;border:8px solid #dfff00;box-shadow:0 0 40px #dfff00,inset 0 0 40px #dfff00;opacity:0;animation:shock .8s cubic-bezier(.1,.8,.3,1) forwards}
@keyframes shock{0%{opacity:1;transform:scale(.15)}100%{opacity:0;transform:scale(5.5);border-width:1px}}
.fw{position:absolute;width:8px;height:8px;margin:-4px;border-radius:50%;background:var(--c);box-shadow:0 0 12px var(--c),0 0 30px var(--c);opacity:0;animation:fw 1.7s cubic-bezier(.12,.75,.25,1) both}
@keyframes fw{0%{opacity:0;transform:translate(0,0) scale(1.4)}3%{opacity:1}70%{opacity:.9}100%{opacity:0;transform:translate(calc(cos(var(--a)) * var(--d)),calc(sin(var(--a)) * var(--d) + 140px)) scale(.4)}}
.cf{position:absolute;opacity:0;border-radius:2px;animation-name:cf;animation-timing-function:cubic-bezier(.1,.7,.3,1);animation-fill-mode:forwards}
@keyframes cf{0%{opacity:1;transform:translate(0,0) rotate(0)}100%{opacity:0;transform:translate(calc(cos(var(--a)) * var(--d)),calc(sin(var(--a)) * var(--d) + 520px)) rotate(var(--r))}}
.sleigh{position:absolute;width:560px;opacity:0;z-index:1}.sleigh svg{width:100%;height:auto;display:block;overflow:visible}
.rd-leg{transform-box:fill-box;transform-origin:50% 0}
.rd-a{animation:gal .27s ease-in-out infinite alternate}.rd-b{animation:gal .27s ease-in-out infinite alternate-reverse}
@keyframes gal{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
.trail{position:absolute;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,rgba(255,211,77,.9),#fff);filter:blur(1px);box-shadow:0 0 18px #ffd34d}

/* 0 · POV hook */
#s0 .bgshot{position:absolute;inset:-60px;background:center/cover;filter:blur(16px) brightness(.32) saturate(1.3);animation:creep ${s3(at(2))}s linear both}
@keyframes creep{from{transform:scale(1.15)}to{transform:scale(1.28)}}
#s0 .cap{position:absolute;left:0;right:0;top:330px;text-align:center;font-size:112px}
#s0 .cap.first{animation:zout .2s ease-in ${s3(at(1) - 0.2)}s forwards}
#s0 .rec{position:absolute;left:70px;top:60px;font-family:'Geist Mono';font-size:26px;letter-spacing:.2em;display:flex;gap:14px;align-items:center;color:#fff}
#s0 .rec:before{content:"";width:22px;height:22px;border-radius:50%;background:#ff3045;box-shadow:0 0 18px #ff3045;animation:gb 1.07s steps(2,end) infinite}
/* 1 · word slams */
.word{position:absolute;inset:0;display:grid;place-items:center;opacity:0;animation:vis ${s3(BEAT)}s linear}
@keyframes vis{from,to{opacity:1}}
.word b{font-size:230px;font-weight:900;letter-spacing:-.06em;line-height:.9;text-transform:uppercase;animation:wordz ${s3(BEAT)}s cubic-bezier(.2,.9,.3,1) both;animation-delay:inherit}
@keyframes wordz{0%{transform:scale(1.7);filter:blur(16px);text-shadow:24px 0 rgba(255,0,80,.8),-24px 0 rgba(0,230,255,.8)}18%{transform:scale(1);filter:blur(0);text-shadow:8px 0 rgba(255,0,80,.6),-8px 0 rgba(0,230,255,.6)}100%{transform:scale(.9);text-shadow:0 0 transparent}}
/* 2 · countdown + hyperspace */
.num{position:absolute;left:50%;top:50%;font-weight:900;font-size:600px;line-height:1;color:#dfff00;text-shadow:0 0 80px rgba(223,255,0,.6),0 0 200px rgba(223,255,0,.3);opacity:0;transform:translate(-50%,-50%);animation:num ${s3(BEAT)}s cubic-bezier(.2,.9,.3,1) both}
@keyframes num{0%{opacity:0;transform:translate(-50%,-50%) scale(2.2) rotate(-12deg);filter:blur(24px)}20%{opacity:1;filter:blur(0);transform:translate(-50%,-50%) scale(1) rotate(0)}90%{opacity:1;transform:translate(-50%,-50%) scale(.86)}100%{opacity:0;transform:translate(-50%,-50%) scale(.8)}}
.bgpop{position:absolute;inset:0;opacity:0;animation:vis ${s3(BEAT)}s linear}
.fly{position:absolute;left:50%;top:50%;font-weight:900;font-size:300px;letter-spacing:-.06em;color:#fff;transform:translate(-50%,-50%);opacity:0;animation:fly ${s3(BEAT)}s cubic-bezier(.6,0,.9,.6) ${s3(at(3, 3))}s both}
@keyframes fly{0%{opacity:0;transform:translate(-50%,-50%) scale(.2)}30%{opacity:1}100%{opacity:1;transform:translate(-50%,-50%) scale(9);filter:blur(10px)}}
/* 3 · the drop */
#s3{display:grid;place-items:center;align-content:center;gap:50px}
#s3 .logo{animation:logoslam 1.1s cubic-bezier(.2,1.2,.3,1) ${s3(at(4))}s both}
@keyframes logoslam{0%{opacity:0;transform:scale(3);filter:blur(40px) brightness(3)}16%{opacity:1;transform:scale(.94);filter:blur(0) brightness(1.8)}30%{transform:scale(1.03)}100%{opacity:1;transform:scale(1);filter:drop-shadow(0 0 60px rgba(223,255,0,.45))}}
.sl1{top:90px;animation:fly1 2.4s cubic-bezier(.5,0,.5,1) ${s3(at(4, 2))}s both}
@keyframes fly1{0%{opacity:1;transform:translate(-700px,60px) rotate(-6deg)}100%{opacity:1;transform:translate(${W + 280}px,-40px) rotate(4deg)}}
/* 4 · giving back */
#s4 .treeimg{position:absolute;right:0;top:0;bottom:0;width:60%;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 30%)}
#s4 .treeimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%;animation:push ${s3(BAR * 2)}s linear ${s3(at(7))}s both}
@keyframes push{from{transform:scale(1.05)}to{transform:scale(1.3) translateX(-40px)}}
#s4 .cap.a{position:absolute;left:110px;top:250px;font-size:112px;width:1100px;animation:zout .2s ease-in ${s3(at(8) - 0.2)}s forwards}
#s4 .gifts{position:absolute;inset:0;display:grid;place-items:center;align-content:center;text-align:center;background:rgba(0,0,0,.72);opacity:0;animation:fin .05s linear ${s3(at(8))}s both}
#s4 .gifts h1{font-size:250px;font-weight:900;letter-spacing:-.05em;line-height:.9}
#s4 .gifts h1 .serif{font-size:1.1em;color:#ffd34d;letter-spacing:-.02em}
/* 5 · the gift */
#s5{perspective:1600px}
.giftwrap{position:absolute;left:50%;top:620px;width:340px;height:340px;margin-left:-170px;transform-style:preserve-3d;animation:antic ${s3(BEAT)}s linear ${s3(at(9))}s both,gshift .5s cubic-bezier(.65,0,.35,1) ${s3(at(9, 3))}s forwards}
@keyframes antic{0%{transform:rotate(0)}20%{transform:rotate(-5deg) scale(1.02)}40%{transform:rotate(6deg) scale(1.04)}60%{transform:rotate(-7deg) scale(1.06)}80%{transform:rotate(8deg) scale(1.08)}100%{transform:rotate(0) scale(1.1)}}
@keyframes gshift{from{transform:scale(1.1)}to{transform:translate(-560px,-40px) scale(.6)}}
.box{position:absolute;inset:0;transform-style:preserve-3d;animation:bspin ${s3(BAR * 3)}s linear ${s3(at(9))}s both}
@keyframes bspin{from{transform:rotateX(-18deg) rotateY(-40deg)}to{transform:rotateX(-18deg) rotateY(320deg)}}
.face{position:absolute;width:340px;height:280px;top:60px;background:linear-gradient(135deg,#ef3b4d,#8e1222);border:1px solid rgba(255,255,255,.15)}
.face:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:44px;margin-left:-22px;background:linear-gradient(90deg,#c9961a,#ffe27a,#c9961a)}
.f1{transform:translateZ(170px)}.f2{transform:rotateY(90deg) translateZ(170px)}.f3{transform:rotateY(180deg) translateZ(170px)}.f4{transform:rotateY(-90deg) translateZ(170px)}
.f5{top:-110px;height:340px;background:linear-gradient(135deg,#ff6b7a,#a3172a);transform:rotateX(90deg);animation:lidfly .7s cubic-bezier(.2,1.2,.5,1) ${s3(at(9, 1))}s forwards}
.f5:after{content:"";position:absolute;top:50%;left:0;right:0;height:44px;margin-top:-22px;background:linear-gradient(180deg,#c9961a,#ffe27a,#c9961a)}
@keyframes lidfly{to{transform:translateY(-720px) rotateX(150deg) rotateZ(-55deg);opacity:0}}
.bow{position:absolute;left:50%;top:-40px;width:220px;height:110px;margin-left:-110px;animation:bowfly .7s cubic-bezier(.2,1.2,.5,1) ${s3(at(9, 1))}s forwards}
@keyframes bowfly{to{transform:translate(-160px,-760px) rotate(-80deg);opacity:0}}
.bow i{position:absolute;top:10px;width:100px;height:80px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;background:radial-gradient(circle at 70% 50%,#ffe27a,#c9961a 70%);box-shadow:inset 0 -8px 16px rgba(0,0,0,.25)}
.bow i:first-child{left:4px;transform:rotate(-18deg)}.bow i:nth-child(2){right:4px;transform:rotate(18deg) scaleX(-1)}
.bow b{position:absolute;left:50%;top:32px;width:44px;height:44px;margin-left:-22px;border-radius:12px;background:linear-gradient(135deg,#ffe27a,#b8820f)}
.rays{position:absolute;left:50%;top:560px;width:2200px;height:2200px;margin:-1100px;background:repeating-conic-gradient(from 0deg,rgba(255,220,140,.4) 0 5deg,transparent 5deg 15deg);-webkit-mask-image:radial-gradient(circle,#000 8%,transparent 58%);opacity:0;animation:rays ${s3(BAR * 3)}s ease-out ${s3(at(9, 1))}s both}
@keyframes rays{0%{opacity:0;transform:scale(.1) rotate(0)}10%{opacity:1}100%{opacity:.6;transform:scale(1) rotate(70deg)}}
.big10{position:absolute;left:0;right:0;top:120px;text-align:center;opacity:0;animation:rise .55s cubic-bezier(.2,1.4,.4,1) ${s3(at(9, 1))}s both,gshift2 .5s cubic-bezier(.65,0,.35,1) ${s3(at(9, 3))}s forwards}
@keyframes rise{from{opacity:0;transform:translateY(300px) scale(.3);filter:blur(20px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes gshift2{to{transform:translate(-560px,40px) scale(.7)}}
.big10 b{display:block;font-size:380px;font-weight:900;letter-spacing:-.06em;line-height:.85;background:linear-gradient(180deg,#fff6c8,#ffd34d 55%,#c48d0e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 0 50px rgba(255,211,77,.55))}
.big10 span{display:block;font-family:'Geist Mono';font-size:38px;letter-spacing:.3em;margin-top:14px;color:#fff;text-transform:uppercase}
.cards{position:absolute;right:110px;top:255px;display:grid;gap:30px;perspective:1400px}
.card{width:860px;padding:30px 44px;border-radius:28px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);display:grid;grid-template-columns:300px 1fr;align-items:center;opacity:0;animation:cardin .32s cubic-bezier(.2,1.4,.4,1) both}
@keyframes cardin{from{opacity:0;transform:translateX(700px) rotateY(-50deg) skewX(-10deg);filter:blur(20px)}to{opacity:1;transform:none;filter:blur(0)}}
.card b{font-size:100px;font-weight:900;letter-spacing:-.04em;color:#dfff00;line-height:1;text-shadow:0 0 30px rgba(223,255,0,.5)}
.card span{font-size:40px;font-weight:800;line-height:1.15}.card small{display:block;white-space:nowrap;font-size:25px;color:rgba(255,255,255,.75);font-weight:500;margin-top:6px}
/* 6 · prices */
#s6{display:grid;align-content:center;justify-items:center;gap:34px}
.head{display:flex;align-items:center;justify-content:center;gap:56px}
#s6 h2{font-size:100px;font-weight:900;letter-spacing:-.04em}
.list{position:relative;width:1500px;border-radius:32px;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.16);padding:10px 60px;box-shadow:0 60px 140px rgba(0,0,0,.6);overflow:hidden}
.list:after{content:"";position:absolute;top:0;bottom:0;width:240px;left:-300px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transform:skewX(-20deg);animation:sheen .6s ease-in ${s3(at(13, 2))}s both}
@keyframes sheen{to{left:1700px}}
.row{display:grid;grid-template-columns:1fr auto;column-gap:40px;align-items:center;padding:22px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:50px;opacity:0;animation:rowin .3s cubic-bezier(.2,1.4,.4,1) both}
@keyframes rowin{from{opacity:0;transform:translateX(-200px) skewX(10deg);filter:blur(12px)}to{opacity:1;transform:none;filter:blur(0)}}
.row:last-child{border-bottom:0}.rn{font-weight:700;white-space:nowrap}
.rp{display:grid;grid-template-columns:250px 320px;column-gap:24px;align-items:center;height:72px}
.rp b{font-weight:900;white-space:nowrap;line-height:72px}.rp small{font-size:.55em;opacity:.8}
.old{position:relative;justify-self:end;font-size:42px;color:rgba(255,255,255,.5);font-weight:600!important}
.old:after{content:"";position:absolute;left:-6px;right:-6px;top:50%;height:5px;border-radius:3px;background:#ff3045;box-shadow:0 0 12px #ff3045;transform-origin:left;transform:scaleX(0) rotate(-4deg);animation:strike .18s ease-out forwards;animation-delay:inherit}
@keyframes strike{to{transform:scaleX(1) rotate(-4deg)}}
.new{justify-self:start;font-size:66px;color:#dfff00;text-shadow:0 0 30px rgba(223,255,0,.55);opacity:0;animation:in .3s cubic-bezier(.2,1.6,.4,1) both}
@keyframes in{from{opacity:0;transform:scale(2);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
.tag2{font-family:'Geist Mono';font-size:26px;letter-spacing:.2em;color:#ff8a96;text-transform:uppercase}
.badge{position:relative;flex:none;padding:20px 32px;border-radius:22px;background:#ff3045;color:#fff;font-weight:900;font-size:50px;line-height:1;text-align:center;border:5px dashed rgba(255,255,255,.85);box-shadow:0 20px 50px rgba(255,48,69,.5);opacity:0;animation:badge .35s cubic-bezier(.2,1.6,.4,1) ${s3(at(13, 2))}s both}
.badge small{display:block;font-size:24px;letter-spacing:.2em;margin-top:6px}
@keyframes badge{from{opacity:0;transform:scale(3.5) rotate(-40deg)}to{opacity:1;transform:rotate(-9deg)}}
/* 7 · 10+ */
#s7{display:grid;place-items:center;align-content:center;text-align:center}
#s7 .zoom{animation:slowz ${s3(BAR - 0.2)}s linear ${s3(at(15))}s both}
@keyframes slowz{from{transform:scale(.94)}to{transform:scale(1.06)}}
.count{font-weight:900;font-size:420px;letter-spacing:-.06em;line-height:.85;counter-reset:n var(--n);animation:count 1s steps(10,end) ${s3(at(15) + 0.05)}s both;background:linear-gradient(180deg,#fff,#dfff00);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 0 40px rgba(223,255,0,.4))}
.count:before{content:counter(n)}
@keyframes count{from{--n:0}to{--n:10}}
.count i{font-style:normal}
#s7 .cap{font-size:84px;margin-top:20px}
/* 8 · montage */
.cut{position:absolute;inset:0;opacity:0;animation:vis ${s3(BEAT * 2)}s linear}
.cut:before{content:"";position:absolute;inset:0;background:radial-gradient(60% 60% at 45% 50%,rgba(223,255,0,.1),transparent 70%)}
.inner{position:absolute;inset:0}
@keyframes drift{from{scale:1}to{scale:1.05}}
@keyframes whipL{from{transform:translateX(1100px) skewX(-16deg);filter:blur(30px)}to{transform:none;filter:blur(0)}}
@keyframes whipR{from{transform:translateX(-1100px) skewX(16deg);filter:blur(30px)}to{transform:none;filter:blur(0)}}
@keyframes zoomIn{from{transform:scale(2.4);filter:blur(30px)}to{transform:none;filter:blur(0)}}
@keyframes zoomOut{from{transform:scale(.3);filter:blur(24px)}to{transform:none;filter:blur(0)}}
@keyframes spinIn{from{transform:rotate(-30deg) scale(1.8);filter:blur(28px)}to{transform:none;filter:blur(0)}}
@keyframes dropIn{from{transform:translateY(-900px) skewY(6deg);filter:blur(28px)}to{transform:none;filter:blur(0)}}
.laptop{position:absolute;left:140px;top:110px;width:1170px}
.lscreen{position:relative;padding:22px 22px 26px;border-radius:26px 26px 10px 10px;background:#0c0c0e;border:2px solid #2a2a30;box-shadow:0 60px 120px rgba(0,0,0,.7),0 0 120px rgba(223,255,0,.12)}
.lscreen img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:6px}
.lbase{height:26px;margin:0 -70px;border-radius:0 0 30px 30px;background:linear-gradient(180deg,#3a3a42,#17171b)}
.phone{position:absolute;left:1360px;top:180px;width:330px;padding:14px;border-radius:52px;background:#0c0c0e;border:2px solid #2a2a30;box-shadow:0 50px 100px rgba(0,0,0,.75);transform:rotate(var(--pr))}
.pscreen{border-radius:40px;overflow:hidden}.pscreen img{display:block;width:100%;aspect-ratio:390/760;object-fit:cover;object-position:top}
.idx{position:absolute;right:90px;top:70px;font-family:'Geist Mono';font-weight:700;font-size:84px;color:#dfff00;text-shadow:0 0 30px rgba(223,255,0,.5)}
.idx small{font-size:.45em;color:rgba(255,255,255,.7)}
.cap.lbl{position:absolute;left:140px;bottom:70px;font-size:72px}
.cap.lbl .tag{font-family:'Geist Mono';font-size:30px;letter-spacing:.18em;text-transform:uppercase;color:#dfff00;font-weight:700}
/* 9 · wall */
#s9{perspective:2000px;background:#000}
.wallwrap{position:absolute;inset:0;animation:tape ${s3(BEAT)}s cubic-bezier(.4,0,1,1) ${s3(at(22, 3))}s both}
@keyframes tape{from{filter:none;transform:none}to{filter:grayscale(1) brightness(.2) blur(4px);transform:translateY(80px) scale(.94)}}
.wall{position:absolute;left:50%;top:50%;width:3600px;margin-left:-1800px;margin-top:-1150px;display:grid;grid-template-columns:repeat(6,1fr);gap:26px;transform:rotateX(48deg) rotateZ(-22deg);animation:wall ${s3(BEAT * 7)}s linear ${s3(at(21))}s both}
@keyframes wall{from{translate:60px 160px}to{translate:-300px -220px}}
.wall img{width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:14px;box-shadow:0 30px 60px rgba(0,0,0,.6)}
#s9 .shade{position:absolute;inset:0;background:radial-gradient(60% 60% at 50% 50%,rgba(0,0,0,.25),rgba(0,0,0,.85))}
#s9 .mid{position:absolute;inset:0;display:grid;place-items:center;align-content:center;text-align:center}
#s9 h2{font-size:220px;font-weight:900;letter-spacing:-.06em;line-height:.86;text-shadow:0 20px 60px rgba(0,0,0,.8)}
#s9 h2 .lime{color:#dfff00;text-shadow:0 0 50px rgba(223,255,0,.5),0 20px 60px rgba(0,0,0,.8)}
#s9 .cap{font-size:64px;margin-top:24px}
/* 10 · nobody */
#s10{display:grid;place-items:center;align-content:center;text-align:center}
#s10 .beam{position:absolute;left:50%;top:-200px;width:1100px;height:1500px;margin-left:-550px;background:radial-gradient(50% 60% at 50% 40%,rgba(223,255,0,.16),transparent 70%);opacity:0;animation:fin .3s ease ${s3(at(23, 3))}s both}
#s10 h2{font-size:150px;font-weight:900;letter-spacing:-.05em;line-height:.95;text-transform:uppercase}
#s10 h2 .huge{font-size:2.1em;color:#dfff00;text-shadow:0 0 60px rgba(223,255,0,.55);letter-spacing:-.06em}
.ticker{position:absolute;left:0;right:0;height:96px;display:flex;align-items:center;overflow:hidden;background:#dfff00;color:#000;font-weight:900;font-size:48px;letter-spacing:-.01em;text-transform:uppercase;opacity:0;animation:fin .05s linear ${s3(at(24))}s both}
.ticker div{white-space:nowrap;animation:tick 5s linear ${s3(at(24))}s both}
.ticker.t1{top:40px;transform:rotate(-2deg) scale(1.05)}.ticker.t2{bottom:40px;transform:rotate(2deg) scale(1.05);background:#fff}
.ticker.t2 div{animation-direction:reverse}
@keyframes tick{from{transform:translateX(0)}to{transform:translateX(-1600px)}}
/* 11 · CTA */
#s11{display:grid;align-content:center;justify-items:center;text-align:center;gap:24px}
#s11 h2{font-size:108px;font-weight:900;letter-spacing:-.04em;line-height:1}
#s11 .url{font-size:96px;font-weight:900;letter-spacing:-.03em;color:#dfff00;text-shadow:0 0 40px rgba(223,255,0,.45)}
.chips{display:flex;gap:22px}.chip{font-size:36px;font-weight:800;padding:18px 34px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08)}
.chip.wa{background:#25d366;color:#04210f;border-color:#25d366}
.legal{position:absolute;left:0;right:0;bottom:62px;text-align:center;font-size:21px;line-height:1.4;color:rgba(255,255,255,.72);padding:0 330px}
.red{color:#ff5a6a}.gold{color:#ffd34d}.lime{color:#dfff00}
.santa{position:absolute;right:90px;bottom:150px;width:230px;opacity:0;animation:up .7s cubic-bezier(.16,1,.3,1) ${s3(at(26))}s both}
.santa svg{width:100%;height:auto;overflow:visible}.santa .sc-chute{display:none}
.santa .sc-arm-r{transform-origin:69px 51px;animation:wave .27s ease-in-out infinite alternate}
@keyframes wave{from{transform:rotate(-104deg)}to{transform:rotate(-146deg)}}
.sl2{top:70px;animation:fly2 2.6s cubic-bezier(.5,0,.5,1) ${s3(at(25, 2))}s both}
@keyframes fly2{0%{opacity:1;transform:translate(${W + 280}px,30px) scaleX(-1)}100%{opacity:1;transform:translate(-700px,-10px) scaleX(-1)}}
.rays2{position:absolute;left:50%;top:40%;width:2400px;height:2400px;margin:-1200px;background:repeating-conic-gradient(from 0deg,rgba(223,255,0,.22) 0 4deg,transparent 4deg 14deg);-webkit-mask-image:radial-gradient(circle,#000 6%,transparent 55%);opacity:0;animation:rays 2.2s ease-out ${s3(at(29))}s both}
.fade{position:absolute;inset:0;background:#000;opacity:0;animation:fin 1.2s ease-in ${s3(DURATION - 1.25)}s both}
${VERTICAL ? REEL_CSS : ""}
</style></head><body><div class="stage"><div class="rgbw"><div class="cam"><div class="pulse"><div class="hand">
<div class="night"></div>
<div class="flakes">${flakes(150, false)}</div>

<section class="sc" id="s0" style="--a:0s;--b:${s3(at(2) - 0.2)}s;--out:zout">
  <div class="bgshot" style="background-image:url(${shot("consoledealers", VERTICAL ? "phone" : "desktop")})"></div>
  <div class="rec">REC · 2027</div>
  ${caption([["POV:", "hl"], ["you're"], ["starting"], ["/"], ["a"], ["business"], ["in"], ["2027.", "gd"]], 0.2, 0.22, "first")}
  ${caption([["…and"], ["nobody"], ["can"], ["/"], ["find"], ["you", "rd"], ["online.", "rd"]], at(1) + 0.1, 0.22, "second")}
</section>

<section class="sc hard" id="s1" style="--a:${s3(at(2))}s;--b:${s3(at(3))}s">
  ${[["New year.", "#000", "#fff"], ["New hustle.", "#dfff00", "#000"], ["New brand.", "#fff", "#000"], ["New website?", "#000", "#dfff00"]].map(([w, bg, c], i) => `<div class="word" style="background:${bg};animation-delay:${s3(at(2, i))}s"><b style="color:${c}">${w}</b></div>`).join("")}
  
</section>

<section class="sc hard" id="s2" style="--a:${s3(at(3))}s;--b:${s3(at(4))}s">
  ${["#100014", "#001410", "#140600"].map((bg, i) => `<div class="bgpop" style="background:radial-gradient(circle,${["rgba(223,255,0,.25)", "rgba(255,80,100,.25)", "rgba(126,224,255,.25)"][i]},${bg} 60%);animation-delay:${s3(at(3, i))}s"></div>`).join("")}
  ${["3", "2", "1"].map((n, i) => `<div class="shock" style="animation-delay:${s3(at(3, i))}s"></div><div class="num" style="animation-delay:${s3(at(3, i))}s">${n}</div>`).join("")}
  <div class="fly">2027</div>
</section>

<section class="sc" id="s3" style="--a:${s3(at(4))}s;--b:${s3(at(7) - 0.2)}s;--out:zout">
  <div class="shock" style="animation-delay:${s3(at(4))}s"></div><div class="shock" style="animation-delay:${s3(at(4) + 0.12)}s;border-color:#ffd34d"></div>
  ${logo(1240)}
  <div class="eyebrow up" style="animation-delay:${s3(at(5))}s">Season's greetings from Nuuhaven</div>
  
</section>
<div>${fireworks(480, 330, at(4), 46, "#ffd34d")}${fireworks(1440, 300, at(4, 1), 46, "#ff6b78")}${fireworks(960, 220, at(4, 2), 54, "#dfff00")}${fireworks(300, 560, at(4, 3), 36, "#7ee0ff")}${fireworks(1650, 580, at(5), 36, "#ff9ae0")}${fireworks(800, 700, at(5, 2), 30, "#ffd34d")}</div>
<div class="sleigh sl1">${sleighSvg(true)}</div>

<section class="sc" id="s4" style="--a:${s3(at(7))}s;--b:${s3(at(9) - 0.2)}s;--in:win;--out:zout">
  <div class="treeimg"><img src="${BASE}/images/festive/tree-3d.jpg"></div>
  ${caption([["This"], ["festive"], ["season,"], ["/"], ["Nuuhaven", "hl"], ["/"], ["is"], ["giving"], ["back.", "gd"]], at(7) + 0.05, 0.16, "a")}
  <div class="gifts"><h1><span class="slam" style="animation-delay:${s3(at(8))}s"><span class="serif">The gifts</span></span><span class="slam red" style="animation-delay:${s3(at(8, 1))}s">are on us.</span></h1></div>
  ${confetti(at(8), 80, 960, 420)}
</section>

<section class="sc" id="s5" style="--a:${s3(at(9))}s;--b:${s3(at(12) - 0.2)}s;--in:zin;--out:wout">
  <div class="rays"></div>
  <div class="giftwrap"><div class="box"><div class="face f1"></div><div class="face f2"></div><div class="face f3"></div><div class="face f4"></div><div class="face f5"></div></div><div class="bow"><i></i><i></i><b></b></div></div>
  ${confetti(at(9, 1), 120, 960, 660)}
  <div class="big10"><b>10%</b><span>Off everything</span></div>
  <div class="cards">
    <div class="card" style="animation-delay:${s3(at(10))}s"><b>FREE</b><span>Website hosting<small>Fast, secure hosting for 12 months</small></span></div>
    <div class="card" style="animation-delay:${s3(at(10, 1))}s"><b>FREE</b><span>Domain name<small>Your business name online, 12 months</small></span></div>
    <div class="card" style="animation-delay:${s3(at(10, 2))}s"><b>2027</b><span>New Business Owner<small>Ends ${CAMPAIGN.endsLabel}</small></span></div>
  </div>
  
</section>

<section class="sc" id="s6" style="--a:${s3(at(12))}s;--b:${s3(at(15) - 0.2)}s;--in:win;--out:zout">
  <div class="tag2 up" style="animation-delay:${s3(at(12))}s">Festive prices</div>
  <div class="head"><h2 class="slam" style="animation-delay:${s3(at(12))}s">Every product, <span class="lime">10% off.</span></h2><div class="badge">10% OFF<small>EVERYTHING</small></div></div>
  <div class="list">${priceRows}</div>
</section>

<section class="sc" id="s7" style="--a:${s3(at(15))}s;--b:${s3(at(16) - 0.2)}s;--in:zin;--out:zout">
  <div class="zoom"><div class="count"><i>+</i></div>
  ${caption([["websites"], ["in"], ["the"], ["past"], ["/"], ["6", "hl"], ["months", "hl"], ["alone.", "gd"]], at(15) + 0.6, 0.15)}</div>
</section>

<section class="sc hard" id="s8" style="--a:${s3(at(16))}s;--b:${s3(at(21))}s">${montage}</section>

<section class="sc hard" id="s9" style="--a:${s3(at(21))}s;--b:${s3(at(23))}s">
  <div class="wallwrap"><div class="wall">${wallTiles}</div><div class="shade"></div>
  <div class="mid"><h2><span class="slam" style="animation-delay:${s3(at(21, 1))}s"><span class="lime">10+</span> live</span><span class="slam" style="animation-delay:${s3(at(21, 2))}s">websites.</span></h2>
  ${caption([["Built"], ["by"], ["Nuuhaven", "hl"], ["in"], ["6"], ["months.", "gd"]], at(21, 3), 0.13)}</div></div>
  
</section>

<section class="sc hard" id="s10" style="--a:${s3(at(23))}s;--b:${s3(at(25) - 0.02)}s">
  <div class="beam"></div><div class="shock" style="animation-delay:${s3(at(23, 3))}s"></div>
  <h2><span class="slam" style="animation-delay:${s3(at(23))}s">Nobody</span><span class="slam" style="animation-delay:${s3(at(23, 1))}s">builds websites</span><span class="slam" style="animation-delay:${s3(at(23, 2))}s">like</span><span class="slam huge" style="animation-delay:${s3(at(23, 3))}s">Nuuhaven.</span></h2>
  <div class="ticker t1"><div>${"Custom-built ✦ No templates ✦ Every one live ✦ ".repeat(6)}</div></div>
  <div class="ticker t2"><div>${"Design ✦ Build ✦ Launch ✦ Grow ✦ ".repeat(8)}</div></div>
</section>

<section class="sc" id="s11" style="--a:${s3(at(25))}s;--b:${s3(DURATION + 5)}s;--in:zin">
  <div class="rays2"></div>
  ${logo(600, `opacity:0;animation:slam .45s cubic-bezier(.2,1.4,.4,1) ${s3(at(25))}s both`)}
  <div class="eyebrow up" style="animation-delay:${s3(at(25, 1))}s">Offer ends ${CAMPAIGN.endsLabel}</div>
  <h2 class="slam" style="animation-delay:${s3(at(25, 2))}s">10% off. <span class="red">Hosting & domain free.</span></h2>
  <div class="url slam" style="animation-delay:${s3(at(26))}s">nuuhaven.com/offer</div>
  <div class="chips up" style="animation-delay:${s3(at(26, 1))}s"><span class="chip wa">WhatsApp 067 717 9269</span><span class="chip">tshepang@nuuhaven.com</span></div>
  <div class="legal up" style="animation-delay:${s3(at(27))}s">Terms and conditions apply. 10% off every Nuuhaven product, plus free hosting and a free domain for 12 months on new websites. Valid until ${CAMPAIGN.endsLabel}.</div>
  
</section>
<div class="sleigh sl2">${sleighSvg(false)}</div>
<div class="santa">${SANTA_SVG}</div>
${confetti(at(29), 140, 960, 300)}
<div class="fg flakes">${flakes(12, true)}</div>${garland}
</div></div></div>
<div class="speed"></div><div class="burn"></div><div class="flash"></div><div class="gl">${slices}</div>
</div><div class="grain"></div><div class="vig"></div><div class="fade"></div>
</div>
<script>
(() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); let s = 99; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = s >>> 24; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); document.querySelector(".grain").style.backgroundImage = "url(" + c.toDataURL() + ")"; })();
window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
window.ready = async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); return [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src); };
</script></body></html>`;
fs.writeFileSync(path.join(VDIR, "action.html"), html);

const FRAMES_DIR = path.join(OUT, "__frames2");
const encodeOnly = args.includes("--encode-only");
if (!encodeOnly) fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });
const port = 9600 + Math.floor(Math.random() * 300);
const prof = fs.mkdtempSync(path.join(path.dirname(target), "prof-"));
const chrome = spawn(CHROME, ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, opened, id = 0; const pend = new Map();
for (let i = 0; i < 60 && !ws; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const pg = l.find((x) => x.type === "page"); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); opened = new Promise((r) => ws.addEventListener("open", r)); break; } } catch {}
  await sleep(200);
}
await opened;
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 600)); return r.result?.result?.value; };
const done = () => { ws.close(); chrome.kill(); setTimeout(() => { try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} process.exit(0); }, 800); };

await send("Page.enable");
const previewAt = val("--preview", null);
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: previewAt ? 1 : SCALE, mobile: false });
await send("Page.navigate", { url: `${BASE}/__video/action.html` });
for (let i = 0; i < 240 && !(await ev(`typeof window.ready === "function"`).catch(() => false)); i++) await sleep(250);
console.log("missing images:", JSON.stringify(await ev("window.ready()")));
if (previewAt) {
  for (const t of previewAt.split(",").map(Number)) {
    await ev(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    fs.writeFileSync(path.join(path.dirname(target), `act-${t}.jpg`), Buffer.from(s.result.data, "base64"));
  }
  console.log("previews written");
  done();
} else {
  const t0 = Date.now();
  for (let i = 0; i < (encodeOnly ? 0 : FRAMES); i++) {
    await ev(`seek(${(i / FPS).toFixed(5)}); Promise.race([new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise(r => setTimeout(r, 400))])`);
    const s = await Promise.race([send("Page.captureScreenshot", { format: "jpeg", quality: 94 }), sleep(20000).then(() => { throw new Error(`frame ${i} capture timed out`); })]);
    fs.writeFileSync(path.join(FRAMES_DIR, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(s.result.data, "base64"));
    if (i % 120 === 0) console.log(`frame ${i}/${FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await send("Emulation.clearDeviceMetricsOverride");
  await send("Page.navigate", { url: `${BASE}/__video/encode-av.html` });
  for (let i = 0; i < 120 && !(await ev(`typeof window.encodeAV === "function"`).catch(() => false)); i++) await sleep(250);
  const vw = W * SCALE, vh = H * SCALE, t1 = Date.now();
  const res = await ev(`encodeAV(${FRAMES}, ${FPS}, ${vw}, ${vh}, "${BASE}/__frames2", ${vw >= 3840 ? 40_000_000 : 16_000_000}, ${DURATION})`);
  console.log("encoded [bytes, video frames, audio frames]", JSON.stringify(res), "in", ((Date.now() - t1) / 1000).toFixed(0), "s");
  const dl = fs.mkdtempSync(path.join(path.dirname(target), "dl-"));
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: dl });
  await ev(`(() => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([window.__mp4], { type: "video/mp4" })); a.download = "v.mp4"; document.body.appendChild(a); a.click(); return 1; })()`);
  const f = path.join(dl, "v.mp4");
  for (let i = 0; i < 800 && !(fs.existsSync(f) && fs.statSync(f).size === res[0]); i++) await sleep(250);
  fs.renameSync(f, target);
  fs.rmSync(dl, { recursive: true, force: true });
  console.log("wrote", target, (fs.statSync(target).size / 1e6).toFixed(1), "MB");
  done();
}
