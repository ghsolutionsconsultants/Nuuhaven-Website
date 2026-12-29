// The premium cut of the 2027 New Business Owner campaign: 60 s, broadcast
// grade. Restrained typography on black, slow camera moves, product-style
// device shots of real client home pages, one accent colour, and the house
// score in its premium mode (no creator effects). Scene changes sit on the
// score's bars at 120 BPM. Score: prestige.js (original).
//   node --experimental-strip-types scripts/video/premium.mjs out.mp4 [--vertical] [--scale 2] [--preview 9,20] [--encode-only]
// --vertical renders a 1080x1920 Instagram Reel with copy kept clear of the
// Reels interface (top ~240 px, bottom ~440 px).
// Needs the built site served at http://localhost:3031. Screenshots come from
// capture-sites.mjs (default ~/Developer/nuu-video/shots).
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";
import { PRODUCTS } from "../../lib/pricing.ts";
import { CAMPAIGN } from "../../lib/campaign.ts";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const OUT = path.join(ROOT, "out");
const args = process.argv.slice(2);
const val = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const target = path.resolve(args.find((a) => a.endsWith(".mp4")) || path.join(ROOT, "nuuhaven-2027-premium.mp4"));
const V = args.includes("--vertical");
const FPS = 30, W = V ? 1080 : 1920, H = V ? 1920 : 1080;
const DURATION = 90;
const SCALE = Number(val("--scale", V ? 1 : 2));
const FRAMES = Number(val("--frames", DURATION * FPS));
const SHOTS = val("--shots", path.join(os.homedir(), "Developer/nuu-video/shots"));
const BASE = "http://localhost:3031";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const VDIR = path.join(OUT, "__video");
fs.mkdirSync(path.join(VDIR, "shots"), { recursive: true });
fs.copyFileSync(path.join(HERE, "mux.js"), path.join(VDIR, "mux.js"));
fs.copyFileSync(path.join(HERE, "prestige.js"), path.join(VDIR, "soundtrack-premium.js"));
fs.writeFileSync(path.join(VDIR, "encode-premium.html"), fs.readFileSync(path.join(HERE, "encode-av.html"), "utf8")
  .replace('<script src="soundtrack.js"></script>', '<script>window.SCORE_PREMIUM = true;</script><script src="soundtrack-premium.js"></script>'));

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
// Home-page captures (top of the page, fully loaded) from capture-sites.mjs.
const shot = (id, kind) => {
  const src = path.join(SHOTS, `${id}-${kind}.jpg`);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(VDIR, "shots", `${id}-${kind}.jpg`));
    return `${BASE}/__video/shots/${id}-${kind}.jpg`;
  }
  return `${BASE}/images/work/${id}.jpg`;
};

const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const R = (n) => "R" + Math.round(n).toLocaleString("en-US");
const F = (n) => R(n * (1 - CAMPAIGN.discount));
const s3 = (n) => `${n.toFixed(3)}s`;
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

// ── Building blocks ──
// A line of type that rises out of its own baseline, the way broadcast titles do.
const line = (html, d, cls = "") => `<span class="ln ${cls}"><span class="li" style="--d:${s3(d)}">${html}</span></span>`;
const fadeUp = (html, d, cls = "") => `<div class="fu ${cls}" style="--d:${s3(d)}">${html}</div>`;
// Kinetic type: words or characters rise one after another.
const words = (parts, d, step = 0.07) => { let k = 0; return parts.map(([t, cls = ""]) => t.split(" ").filter(Boolean).map((w) => `<span class="ln wd"><span class="li ${cls}" style="--d:${s3(d + step * k++)}">${w}</span></span>`).join(" ")).join(" "); };
const chars = (parts, d, step = 0.028) => { let k = 0; return parts.map(([t, cls = ""]) => `<span class="${cls}">${[...t].map((ch) => ch === " " ? " " : `<span class="ch" style="--d:${s3(d + step * k++)}">${ch}</span>`).join("")}</span>`).join(""); };
const scene = (id, a, b, body, cls = "") => `<section class="sc ${cls}" id="${id}" style="--a:${s3(a)};--b:${s3(b)}">${body}</section>`;

// Hero: a laptop and phone showing all ten client home pages, four seconds each,
// beside a card with the client's logo, brand colours, what they do and the
// type of site we built (judged on complexity against Nuuhaven's tiers).
// Colours and descriptions come from the case studies on /work.
const CARD = {
  consoledealers: { d: "Where South African gamers buy, sell, repair and trade.", t: "Marketplace platform", l: 3, tier: "Enterprise", acc: "#ff7a14", bg: "#0b0b0b", c: [["#050507", "Ink"], ["#ff7a14", "Ember"], ["#3ddc97", "Trust Green"]] },
  zante: { d: "An online hair store that sells in seasonal drops.", t: "E-commerce store", l: 3, tier: "E-Commerce", acc: "#d9558f", bg: "#f9f8f6", c: [["#2b1433", "Plum"], ["#d9558f", "Zante Pink"], ["#f6b8cf", "Petal"]] },
  nucleus: { d: "Digital trust and technology risk assurance.", t: "Corporate website", l: 2, tier: "Professional", acc: "#f4801e", bg: "#ffffff", c: [["#0b50c8", "Trust Blue"], ["#f4801e", "Signal Orange"], ["#0a192f", "Deep Navy"]] },
  "45one": { d: "Football in depth: podcasts, tactics and fantasy league.", t: "Content platform", l: 3, tier: "Enterprise", acc: "#f2ff00", bg: "#050505", c: [["#f2ff00", "Volt Yellow"], ["#0c0c0d", "Pitch Black"], ["#f4f4f2", "Chalk"]] },
  drnontu: { d: "A GP practice caring for patients across two locations.", t: "Practice website", l: 2, tier: "Professional", acc: "#ddb46a", bg: "#f9f6ef", c: [["#31310f", "Deep Olive"], ["#c69036", "Gold"], ["#fdfaf5", "Cream"]] },
  omn: { d: "Johannesburg's outdoor cinema experience.", t: "Event website", l: 2, tier: "Professional", acc: "#ff2d43", bg: "#130409", c: [["#e8001c", "Cinema Red"], ["#f00892", "Neon Pink"], ["#020408", "Midnight"]] },
  hlophe: { d: "Outdoor advertising inside Gauteng's townships.", t: "Corporate website", l: 2, tier: "Professional", acc: "#a78bfa", bg: "#0c0d21", c: [["#a78bfa", "Violet"], ["#c4b5fd", "Lavender"], ["#05051a", "Night Indigo"]] },
  lona: { d: "Premium passenger transport across Gauteng.", t: "Corporate website", l: 2, tier: "Professional", acc: "#c9a84c", bg: "#ffffff", c: [["#c9a84c", "Champagne Gold"], ["#fef8e8", "Ivory"], ["#1c1c1e", "Charcoal"]] },
  cta: { d: "A framework that proves software can be trusted.", t: "Framework and trust registry", l: 3, tier: "Enterprise", acc: "#5b8def", bg: "#ffffff", c: [["#0e2143", "Midnight Navy"], ["#0b50c8", "Trust Blue"], ["#f4801e", "Signal Orange"]] },
  dtff: { d: "A non-profit protecting digital public infrastructure.", t: "Foundation website", l: 2, tier: "Professional", acc: "#e0763a", bg: "#f3f2ee", c: [["#0e2b4a", "Deep Navy"], ["#bc5012", "Rust"], ["#f2f0ec", "Stone"]] },
};
const LOGOS = path.join(os.homedir(), "Developer/nuu-video/logos");
fs.mkdirSync(path.join(VDIR, "logos"), { recursive: true });
const logoSrc = (id) => { fs.copyFileSync(path.join(LOGOS, `${id}.png`), path.join(VDIR, "logos", `${id}.png`)); return `${BASE}/__video/logos/${id}.png`; };
const SLOT = 4, HERO_END = 8 + SLOT * SITES.length; // 48
const HERO = SITES.map((_, i) => [i, 8 + SLOT * i]); // [site index, start time]
const heroScreens = (kind) => HERO.map(([i, t], k) => `<img class="hs" src="${shot(SITES[i][0], kind)}" style="--d:${s3(k ? t : 0)};z-index:${k + 1}">`).join("");
const heroCopy = [["Look established from day one.", 8.5], ["Get found when customers search.", 20.3], ["Turn visitors into customers.", 32.3]];
const heroCaps = heroCopy.map(([t, d], k) => `<div class="hcap" style="--d:${s3(d)};--e:${s3(k < 2 ? heroCopy[k + 1][1] - 0.45 : HERO_END - 0.45)}">${line(t, d)}</div>`).join("");
const heroCards = HERO.map(([i, t], k) => {
  const [id, name] = SITES[i], c = CARD[id], d = k ? t + 0.25 : 8.9, e = k < HERO.length - 1 ? t + SLOT - 0.35 : HERO_END - 0.4;
  const bars = [1, 2, 3].map((n) => `<i class="${n <= c.l ? "on" : ""}" style="--f:${s3(d + 0.55 + n * 0.12)}"></i>`).join("");
  const sw = c.c.map(([hex, nm], n) => `<span><i style="background:${hex};--f:${s3(d + 0.7 + n * 0.1)}"></i>${nm}</span>`).join("");
  return `<div class="card" style="--d:${s3(d)};--e:${s3(e)};--acc:${c.acc}">
    <div class="wm">${String(i + 1).padStart(2, "0")}</div>
    <div class="lg kid" style="background:${c.bg};--k:0"><img src="${logoSrc(id)}"><i class="lgsheen"></i></div>
    <div class="kid" style="--k:1"><div class="idx">${String(i + 1).padStart(2, "0")} / 10</div><div class="nm">${name}</div></div>
    <p class="ds kid" style="--k:2">${c.d}</p>
    <div class="meta kid" style="--k:3"><div class="ty"><span class="k">Site type</span><b>${c.t}</b><div class="lv">${bars}<em>${c.tier}</em></div></div>
    <div class="sw"><span class="k">Brand colours</span><div class="ch">${sw}</div></div></div>
  </div>`;
}).join("");
const heroGlows = HERO.map(([i, t], k) => `<i style="--d:${s3(k ? t - 0.2 : 8)};--e:${s3(k < HERO.length - 1 ? t + SLOT - 0.2 : HERO_END)};background:radial-gradient(42% 46% at ${V ? "50% 34%" : "34% 52%"},${CARD[SITES[i][0]].acc}55,transparent 72%)"></i>`).join("");

const priceRows = [
  ["Essential website", "essential"], ["Professional website", "multi"], ["Enterprise website", "enterprise", "+"],
  ["Brand identity pack", "brand-basic"], ["LinkedIn page management", "linkedin"],
].map(([t, id, plus = ""], i) => {
  const p = P[id], mo = p.monthly ? "<small>/mo</small>" : plus, d = 62.6 + i * 0.4;
  return `<div class="row" style="--d:${s3(d)}"><span class="rn">${t}</span><span class="ro"><s>${R(p.min)}${mo}</s></span><span class="rnw">${F(p.min)}${mo}<em class="save" style="--f:${s3(d + 0.55)}">Save ${R(p.min * CAMPAIGN.discount)}${p.monthly ? "/mo" : ""}</em></span></div>`;
}).join("");

const siteGrid = SITES.map(([id, name, kind], i) => `<figure class="tile" style="--d:${s3(70.2 + i * 0.08)}"><img src="${shot(id, "desktop")}"><figcaption><b>${name}</b>${V ? "" : `<span>${kind}</span>`}</figcaption></figure>`).join("");

const bokeh = Array.from({ length: V ? 14 : 12 }, () => {
  const s = 40 + rnd() * 90, dur = 14 + rnd() * 12, gold = rnd() < 0.7;
  return `<i style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;background:${gold ? "rgba(255,206,120,.55)" : "rgba(255,255,255,.4)"};animation-duration:${dur.toFixed(1)}s;animation-delay:-${(rnd() * dur).toFixed(1)}s;filter:blur(${(10 + s / 5).toFixed(0)}px)"></i>`;
}).join("");

const lock = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
const WA = `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.9 2.3 1 2.5c.1.2 1.7 2.6 4.1 3.6 1.5.7 2.1.7 2.9.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.3-.2Z"/></svg>`;
const URL_TEXT = "www.yourbusiness.co.za";
const LEGAL = `Terms and conditions apply. 10% off every Nuuhaven product, plus free hosting and a free domain for 12 months on new websites. Valid until ${CAMPAIGN.endsLabel}.`;

// Per-format layout. Landscape is the TV master; vertical keeps copy inside the Reels safe area.
const L = V ? {
  h1: 104, h2: 86, eyebrow: 26, body: 40,
  mac: { w: 780, left: 50, top: 400 }, iph: { w: 190, left: 840, top: 628 }, hcapTop: 286, hlabTop: 392,
  big: 240, list: 960, rowName: 40, rowOld: 36, rowNew: 58,
} : {
  h1: 120, h2: 96, eyebrow: 24, body: 40,
  mac: { w: 1000, left: 110, top: 250 }, iph: { w: 200, left: 975, top: 540 }, hcapTop: 92, hlabTop: 196,
  big: 330, list: 1380, rowName: 46, rowOld: 38, rowNew: 58,
};

const css = `
@property --n { syntax: '<integer>'; initial-value: 0; inherits: false; }
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;color:#f5f5f7;font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.stage{position:absolute;inset:0;overflow:hidden}
.ease{}
/* scene windows: fade in, then out with a soft defocus */
.sc{position:absolute;inset:0;opacity:0;animation:scin .7s cubic-bezier(.22,1,.36,1) var(--a) both,scout .6s cubic-bezier(.55,0,.75,.2) var(--b) forwards}
@keyframes scin{from{opacity:0}to{opacity:1}}
@keyframes scout{from{opacity:1;filter:blur(0);transform:scale(1)}to{opacity:0;filter:blur(14px);transform:scale(1.025)}}
.center{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
${V ? ".center{padding:240px 70px 440px}" : ""}
/* type */
.ln{display:block;overflow:hidden;padding:.06em .04em .12em;margin:-.06em -.04em -.12em}
.li{display:inline-block;animation:rise 1.1s cubic-bezier(.16,1,.3,1) var(--d) both}
@keyframes rise{from{transform:translateY(108%);opacity:0;filter:blur(6px)}40%{opacity:1}to{transform:none;opacity:1;filter:blur(0)}}
.fu{animation:fu 1s cubic-bezier(.16,1,.3,1) var(--d) both}
@keyframes fu{from{opacity:0;transform:translateY(26px);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
.h1{font-size:${L.h1}px;font-weight:700;letter-spacing:-.045em;line-height:1.02}
.h2{font-size:${L.h2}px;font-weight:700;letter-spacing:-.04em;line-height:1.05}
.eyebrow{font-family:'Geist Mono',monospace;font-size:${L.eyebrow}px;letter-spacing:.32em;text-transform:uppercase;color:#d8b46a}
.body{font-size:${L.body}px;font-weight:500;color:#a1a1a6;letter-spacing:-.01em;line-height:1.35}
.dim{color:#86868b}
.lime{color:#dfff00}
.ti{background:linear-gradient(180deg,#ffffff 0%,#e8e8ed 45%,#9d9da3 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
/* atmosphere */
.glow{position:absolute;inset:-10%;background:radial-gradient(50% 42% at 50% 46%,rgba(255,196,120,.10),transparent 70%),radial-gradient(40% 35% at 72% 70%,rgba(223,255,0,.05),transparent 70%);animation:glow 90s linear 0s both}
@keyframes glow{from{transform:translate(-3%,2%) scale(1)}to{transform:translate(3%,-2%) scale(1.08)}}
.bokeh{position:absolute;inset:0;opacity:.22}
.bokeh i{position:absolute;border-radius:50%;animation:drift linear infinite}
@keyframes drift{0%{transform:translateY(60px);opacity:0}20%{opacity:1}80%{opacity:1}100%{transform:translateY(-${V ? 420 : 260}px);opacity:0}}
.grain{position:absolute;inset:-100px;opacity:.05;mix-blend-mode:overlay;background-size:256px 256px;animation:grain .5s steps(6) infinite}
@keyframes grain{0%{transform:translate(0,0)}20%{transform:translate(-37px,21px)}40%{transform:translate(28px,-44px)}60%{transform:translate(-51px,-12px)}80%{transform:translate(43px,38px)}100%{transform:translate(0,0)}}
.vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%);pointer-events:none}
.fade{position:absolute;inset:0;background:#000;opacity:0;animation:fadeout 1.1s ease-in 88.85s forwards}
@keyframes fadeout{to{opacity:1}}
.fadein{position:absolute;inset:0;background:#000;animation:fadein 1.2s ease-out 0s both}
@keyframes fadein{from{opacity:1}to{opacity:0}}

/* A · cold open */
#a .stack{position:absolute;inset:0;display:grid;place-items:center}
#a .t1,#a .t2{grid-area:1/1;text-align:center}
#a .t1{animation:out1 .6s cubic-bezier(.55,0,.75,.2) 3.55s forwards}
@keyframes out1{to{opacity:0;filter:blur(12px);transform:translateY(-20px)}}
#a .t2{animation:out2 .5s cubic-bezier(.55,0,.75,.2) 7.15s forwards}
@keyframes out2{to{opacity:0;filter:blur(14px);transform:scale(1.15)}}
#a .eb{position:absolute;left:0;right:0;top:${V ? 300 : 120}px;text-align:center}
#a .push{position:absolute;inset:0;animation:slowpush 8s linear 0s both}
@keyframes slowpush{from{transform:scale(1)}to{transform:scale(1.06)}}

/* B · product hero */
#b .rig{position:absolute;inset:0;perspective:2400px}
#b .cam{position:absolute;inset:0;transform-origin:50% 60%;animation:heroin 1.8s cubic-bezier(.16,1,.3,1) 8s both,herodrift 40s linear 8s both}
@keyframes heroin{from{opacity:0;transform:translateY(140px) rotateX(18deg) scale(.88)}to{opacity:1;transform:none}}
@keyframes herodrift{from{scale:1}to{scale:1.05}}
.mac{position:absolute;left:${L.mac.left}px;top:${L.mac.top}px;width:${L.mac.w}px}
.mac .lid{position:relative;border-radius:${L.mac.w * 0.026}px ${L.mac.w * 0.026}px 0 0;background:#0b0b0c;padding:${L.mac.w * 0.016}px ${L.mac.w * 0.016}px ${L.mac.w * 0.03}px;box-shadow:0 0 0 2px #2b2c30,0 0 0 3px #4a4b50}
.mac .lid:after{content:"";position:absolute;left:50%;top:${L.mac.w * 0.004}px;width:${L.mac.w * 0.006}px;height:${L.mac.w * 0.006}px;margin-left:-${L.mac.w * 0.003}px;border-radius:50%;background:#1d1e22}
.screen{position:relative;isolation:isolate;z-index:0;aspect-ratio:16/10;overflow:hidden;border-radius:4px;background:#000}
.mac{z-index:1}
.screen img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top center}
.hs{opacity:0;transform-origin:50% 0;animation:hsin .8s cubic-bezier(.22,1,.36,1) var(--d) both,kb 6s linear var(--d) both}
@keyframes hsin{from{opacity:0}to{opacity:1}}
@keyframes kb{from{transform:scale(1.0)}to{transform:scale(1.045)}}
.glare{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.10) 0%,rgba(255,255,255,0) 38%);pointer-events:none;z-index:9}
.sweep{position:absolute;top:-20%;bottom:-20%;width:30%;left:-40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.16),transparent);transform:skewX(-18deg);z-index:10;opacity:0;animation:sweep 1.3s cubic-bezier(.45,0,.2,1) var(--d) both}
@keyframes sweep{0%{left:-40%;opacity:1}100%{left:130%;opacity:1}}
.mac .base{position:relative;height:${L.mac.w * 0.034}px;margin:0 -${L.mac.w * 0.07}px;border-radius:0 0 ${L.mac.w * 0.03}px ${L.mac.w * 0.03}px / 0 0 ${L.mac.w * 0.02}px ${L.mac.w * 0.02}px;background:linear-gradient(180deg,#e9eaee 0%,#c3c5cb 38%,#8e9096 100%);box-shadow:0 30px 60px rgba(0,0,0,.65)}
.mac .base:before{content:"";position:absolute;left:50%;top:0;width:15%;height:42%;margin-left:-7.5%;border-radius:0 0 ${L.mac.w * 0.012}px ${L.mac.w * 0.012}px;background:linear-gradient(180deg,#a5a7ad,#c9cbd0)}
.mac .shadow{position:absolute;left:-4%;right:-4%;bottom:-${L.mac.w * 0.05}px;height:${L.mac.w * 0.06}px;background:radial-gradient(50% 50% at 50% 50%,rgba(0,0,0,.75),transparent);filter:blur(10px);z-index:-1}
.iph{position:absolute;z-index:5;left:${L.iph.w > 0 ? L.iph.left : 0}px;top:${L.iph.top}px;width:${L.iph.w}px;aspect-ratio:9/19.5;border-radius:${L.iph.w * 0.17}px;padding:${L.iph.w * 0.035}px;background:#0a0a0b;box-shadow:0 0 0 2px #5b5c61,0 0 0 4px #2a2b2f,0 50px 80px rgba(0,0,0,.7);animation:phonein 1.6s cubic-bezier(.16,1,.3,1) 8.35s both}
@keyframes phonein{from{opacity:0;transform:translate(80px,60px) rotate(4deg)}to{opacity:1;transform:rotate(-2deg)}}
.iph .screen{aspect-ratio:auto;height:100%;border-radius:${L.iph.w * 0.135}px}
.iph .island{position:absolute;left:50%;top:${L.iph.w * 0.07}px;width:30%;height:${L.iph.w * 0.085}px;margin-left:-15%;border-radius:99px;background:#000;z-index:11}
.hcap{position:absolute;left:0;right:0;top:${L.hcapTop}px;text-align:center;font-size:${V ? 58 : 70}px;font-weight:700;letter-spacing:-.04em;animation:hcapout .45s ease-in var(--e) forwards}
@keyframes hcapout{to{opacity:0;filter:blur(10px);transform:translateY(-14px)}}
.hlab{position:absolute;left:0;right:0;top:${L.hlabTop}px;text-align:center;font-family:'Geist Mono',monospace;font-size:${V ? 24 : 22}px;letter-spacing:.22em;text-transform:uppercase;color:#a1a1a6;opacity:0;animation:fu .45s cubic-bezier(.16,1,.3,1) var(--d) both,hcapout .25s ease-in var(--e) forwards}
.hlab b{color:#dfff00;font-weight:500;margin-right:.9em}.hlab i{font-style:normal;margin:0 .7em;color:#555}


/* site cards */
.glows i{position:absolute;inset:0;opacity:0;animation:gin .9s ease var(--d) both,gout .6s ease var(--e) forwards}
@keyframes gin{from{opacity:0}to{opacity:.6}}@keyframes gout{to{opacity:0}}
.cards{position:absolute;${V ? "left:50px;right:50px;top:1070px;height:410px" : "left:1270px;width:590px;top:230px;height:740px"}}
.card{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:${V ? 14 : 22}px;opacity:0;animation:cardin .9s cubic-bezier(.16,1,.3,1) var(--d) both,cardout .35s ease-in var(--e) forwards}
@keyframes cardin{from{opacity:0;transform:translateX(${V ? 0 : 60}px) translateY(${V ? 40 : 0}px);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes cardout{to{opacity:0;transform:translateX(${V ? 0 : -30}px) translateY(${V ? -20 : 0}px);filter:blur(8px)}}
.card .lg{border-radius:${V ? 14 : 18}px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.16),0 24px 50px rgba(0,0,0,.55),0 0 60px color-mix(in srgb,var(--acc) 30%,transparent)}
.card .lg img{display:block;max-height:${V ? 84 : 118}px;max-width:${V ? 520 : 590}px}
.card .idx{font-family:'Geist Mono',monospace;font-size:${V ? 18 : 19}px;letter-spacing:.24em;color:var(--acc)}
.card .nm{font-size:${V ? 52 : 56}px;font-weight:700;letter-spacing:-.035em;line-height:1.04;margin-top:4px}
.card .ds{font-size:${V ? 30 : 29}px;font-weight:500;color:#a1a1a6;line-height:1.35;letter-spacing:-.01em}
.card .meta{display:flex;${V ? "gap:44px;margin-top:4px" : "flex-direction:column;gap:24px;margin-top:6px"}}
.card .k{display:block;font-family:'Geist Mono',monospace;font-size:${V ? 15 : 15}px;letter-spacing:.24em;text-transform:uppercase;color:#6e6e73;margin-bottom:10px}
.card .ty b{display:block;font-size:${V ? 27 : 30}px;font-weight:600;letter-spacing:-.02em}
.card .lv{display:flex;align-items:center;gap:6px;margin-top:12px}
.card .lv i{position:relative;width:${V ? 30 : 36}px;height:6px;border-radius:3px;background:rgba(255,255,255,.14);overflow:hidden}
.card .lv i.on:after{content:"";position:absolute;inset:0;background:var(--acc);transform-origin:left;animation:fill .5s cubic-bezier(.16,1,.3,1) var(--f) both}
@keyframes fill{from{transform:scaleX(0)}to{transform:none}}
.card .lv em{font-style:normal;margin-left:10px;font-size:${V ? 18 : 19}px;font-weight:600;color:#d2d2d7}
.card .ch{display:flex;gap:${V ? 10 : 14}px}
.card .ch span{width:${V ? 96 : 108}px;display:flex;flex-direction:column;gap:9px;font-size:${V ? 15 : 16}px;color:#a1a1a6;line-height:1.2}
.card .ch i{width:${V ? 50 : 60}px;height:${V ? 50 : 60}px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22),0 10px 24px rgba(0,0,0,.45);animation:pop .55s cubic-bezier(.2,1.5,.4,1) var(--f) both}
@keyframes pop{from{transform:scale(0)}to{transform:none}}


/* ── motion layer ── */
.wd{display:inline-block}
.ch{display:inline-block;animation:chr .9s cubic-bezier(.16,1,.3,1) var(--d) both}
@keyframes chr{from{opacity:0;transform:translateY(.55em) rotateX(-80deg) scale(.9);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
.po{position:relative}
.po:after{content:"";position:absolute;left:-2%;right:-2%;top:54%;height:.07em;background:#ff453a;border-radius:9px;transform-origin:left;transform:scaleX(0);animation:draw .55s cubic-bezier(.65,0,.35,1) 2.4s forwards}
@keyframes draw{to{transform:scaleX(1)}}
.uline{display:block;height:.07em;margin:.08em auto 0;width:${V ? 360 : 420}px;background:linear-gradient(90deg,transparent,#dfff00,transparent);transform:scaleX(0);animation:draw .8s cubic-bezier(.65,0,.35,1) 5.4s forwards;box-shadow:0 0 30px #dfff00}
.zt{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:3}
.zt span{font-size:${V ? 400 : 560}px;font-weight:900;letter-spacing:-.07em;color:transparent;-webkit-text-stroke:2px rgba(223,255,0,.55);opacity:0;animation:ztin 1s ease 6.3s both,ztgo 1s cubic-bezier(.75,0,.25,1) 7.2s forwards}
@keyframes ztin{from{opacity:0;transform:scale(.8)}to{opacity:.6;transform:scale(1)}}
@keyframes ztgo{0%{opacity:.6;transform:scale(1);filter:blur(0)}60%{opacity:1}100%{opacity:0;transform:scale(26);filter:blur(6px)}}
.burst{position:absolute;inset:0;z-index:4;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.9),rgba(223,255,0,.35) 18%,transparent 55%);opacity:0;animation:burst 1s cubic-bezier(.2,.8,.2,1) 7.95s both}
@keyframes burst{0%{opacity:0;transform:scale(.4)}12%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
#b .orbit{position:absolute;inset:0;transform-style:preserve-3d;animation:orbit 16s ease-in-out 8s infinite}
@keyframes orbit{0%,100%{rotate:0 1 0 -9deg}50%{rotate:0 1 0 9deg}}
.mac .screen{animation:${HERO.slice(1).map(([, t]) => `rack .7s ease-in-out ${s3(t - 0.35)}`).join(",")}}
@keyframes rack{0%,100%{filter:blur(0) brightness(1)}50%{filter:blur(5px) brightness(1.25)}}
.iph{translate:0 0;animation:phonein 1.6s cubic-bezier(.16,1,.3,1) 8.35s both,bob 5s ease-in-out 9.5s infinite}
@keyframes bob{0%,100%{translate:0 0}50%{translate:0 -${V ? 18 : 22}px}}
.card{animation:cardout .35s ease-in var(--e) forwards;opacity:1}
.card .kid{animation:kid .9s cubic-bezier(.16,1,.3,1) calc(var(--d) + var(--k) * .09s) both}
@keyframes kid{from{opacity:0;transform:translate(${V ? "0,34px" : "70px,0"});filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
.card .lg{position:relative}
.card .lg.kid{animation-name:kidlogo}
@keyframes kidlogo{from{opacity:0;transform:scale(.6) rotateY(-50deg);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
.lgsheen{position:absolute;top:0;bottom:0;width:40%;left:-60%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:skewX(-20deg);animation:lgs 1s ease-in-out calc(var(--d) + .7s) both}
@keyframes lgs{from{left:-60%}to{left:130%}}
.card .wm{position:absolute;${V ? "right:-10px;top:-120px;font-size:300px" : "right:-40px;top:-150px;font-size:420px"};font-weight:900;letter-spacing:-.06em;line-height:1;color:transparent;-webkit-text-stroke:2px color-mix(in srgb,var(--acc) 40%,transparent);opacity:0;animation:wm 4s cubic-bezier(.16,1,.3,1) var(--d) both;z-index:-1}
@keyframes wm{0%{opacity:0;transform:translateY(80px) scale(.9)}25%{opacity:.55}100%{opacity:.4;transform:translateY(-30px) scale(1)}}
.numwrap{position:relative;display:grid;place-items:center}
.num{position:relative;z-index:1}
#c .num{animation:count 1.3s cubic-bezier(.2,.7,.2,1) 49.1s both,shine 3.2s cubic-bezier(.45,0,.2,1) 50.2s both,slamin 1s cubic-bezier(.16,1,.3,1) 49s both}
@keyframes slamin{from{opacity:0;transform:scale(1.7);filter:blur(24px)}to{opacity:1;transform:none;filter:blur(0)}}
.orb{position:absolute;width:${V ? 700 : 900}px;height:${V ? 700 : 900}px;border-radius:50%;background:radial-gradient(circle,rgba(223,255,0,.28),rgba(255,210,120,.08) 45%,transparent 70%);filter:blur(10px);opacity:0;animation:orb 4.6s ease-out 48.9s both}
@keyframes orb{0%{opacity:0;transform:scale(.3)}20%{opacity:1}100%{opacity:.7;transform:scale(1.1)}}
.ring{position:absolute;width:${V ? 300 : 380}px;height:${V ? 300 : 380}px;border-radius:50%;border:2px solid rgba(223,255,0,.7);opacity:0;animation:ring 1.4s cubic-bezier(.16,1,.3,1) 49.15s both}
@keyframes ring{from{opacity:1;transform:scale(.4)}to{opacity:0;transform:scale(3.2)}}
.strike{position:relative}
.strike:after{content:"";position:absolute;left:-3%;right:-3%;top:52%;height:.08em;border-radius:9px;background:#ff453a;transform-origin:left;transform:scaleX(0);animation:draw .5s cubic-bezier(.65,0,.35,1) 51.1s forwards}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:${V ? "14px 14px" : "16px"};margin-top:${V ? 34 : 28}px;max-width:${V ? 900 : 1300}px}
.chip{display:inline-flex;align-items:center;gap:12px;padding:${V ? "14px 24px" : "13px 24px"};border-radius:999px;background:rgba(223,255,0,.08);border:1px solid rgba(223,255,0,.35);font-size:${V ? 28 : 26}px;font-weight:600;color:#f5f5f7;opacity:0;animation:chipin .6s cubic-bezier(.2,1.4,.4,1) var(--d) both}
.chip i{font-style:normal;color:#000;background:#dfff00;width:1.2em;height:1.2em;border-radius:50%;display:grid;place-items:center;font-size:.75em;font-weight:900}
@keyframes chipin{from{opacity:0;transform:translateY(20px) scale(.8)}to{opacity:1;transform:none}}
#f .list{perspective:1400px}
#f .row{transform-origin:50% 0}
@keyframes rowin{from{opacity:0;transform:rotateX(-75deg) translateY(10px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
#f .rnw{white-space:nowrap}
#f .save{display:inline-block;vertical-align:middle;margin-left:${V ? 18 : 16}px;padding:6px 14px;border-radius:999px;border:1.5px solid #dfff00;color:#dfff00;font-style:normal;font-family:'Geist Mono',monospace;font-size:${V ? 18 : 16}px;font-weight:500;letter-spacing:.08em;text-transform:uppercase;opacity:0;animation:chipin .5s cubic-bezier(.2,1.6,.4,1) var(--f) both;position:relative;top:-.3em}
${V ? "" : "#f .row{grid-template-columns:1fr 220px 440px}"}
#g .grid{perspective:1600px}
#g .gridin{display:flex;flex-wrap:wrap;justify-content:center;gap:inherit;transform-origin:50% 40%;animation:pullback 2.2s cubic-bezier(.16,1,.3,1) 70s both}
@keyframes pullback{from{transform:scale(2.4) rotateX(18deg)}to{transform:none}}
@keyframes tilein{from{opacity:0;transform:translateZ(-400px) rotateY(35deg);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
.slam{opacity:0;animation:slamw .7s cubic-bezier(.16,1,.3,1) var(--d) both}
@keyframes slamw{from{opacity:0;transform:scale(1.6);filter:blur(18px);letter-spacing:.04em}to{opacity:1;transform:none;filter:blur(0)}}
.glowtxt{text-shadow:0 0 60px rgba(223,255,0,.55)}
.streak{position:absolute;top:0;bottom:0;width:16%;left:-30%;background:linear-gradient(90deg,transparent,rgba(223,255,0,.22),transparent);transform:skewX(-20deg);animation:lgs .9s cubic-bezier(.65,0,.35,1) 77.05s both}
.iris{position:absolute;inset:0;z-index:6;background:#dfff00;clip-path:circle(0% at 50% 50%);pointer-events:none;animation:iris .55s cubic-bezier(.7,0,.3,1) 77.6s forwards,irisout .6s ease-out 78.15s forwards}
@keyframes iris{to{clip-path:circle(80% at 50% 50%)}}
@keyframes irisout{to{opacity:0}}
.logowrap{position:relative;display:inline-block;overflow:hidden;-webkit-mask-image:url(${BASE}/images/brand/logo-clean-transparent.png);-webkit-mask-size:100% 100%}
.lsheen{position:absolute;top:0;bottom:0;width:35%;left:-50%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent);transform:skewX(-20deg);animation:lgs 1.2s ease-in-out 78.9s both}
.logowrap .logo{display:block}
#i .cta .fu{position:relative;overflow:visible}
.tap{position:absolute;left:${V ? 37 : 32}px;top:50%;width:70px;height:70px;margin-top:-35px;border-radius:50%;background:rgba(255,255,255,.75);opacity:0;animation:tap 1s ease-out 81.6s both,tap 1s ease-out 85.6s forwards}
@keyframes tap{0%{opacity:0;transform:scale(.2)}15%{opacity:.85;transform:scale(.6)}100%{opacity:0;transform:scale(2.6)}}

/* C · 10% */
#c .num{font-size:${L.big}px;font-weight:800;letter-spacing:-.07em;line-height:.9;counter-reset:n var(--n);background:linear-gradient(100deg,#8e8e93 0%,#ffffff 18%,#c7c7cc 32%,#ffffff 46%,#8e8e93 70%);background-size:260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:count 1.3s cubic-bezier(.2,.7,.2,1) 49.1s both,shine 3.2s cubic-bezier(.45,0,.2,1) 50.2s both,fu 1s cubic-bezier(.16,1,.3,1) 49s both}
#c .num:after{content:counter(n)}
@keyframes count{from{--n:500}to{--n:150}}
@keyframes shine{from{background-position:100% 0}to{background-position:0 0}}
#c .push{animation:slowpush 6s linear 48s both}
#c .sub{margin-top:${V ? 26 : 18}px}

/* D · free hosting and domain */
#d .bar{margin-top:${V ? 70 : 56}px;display:flex;align-items:center;gap:${V ? 22 : 20}px;width:${V ? 900 : 980}px;padding:${V ? "28px 38px" : "26px 38px"};border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.08);font-size:${V ? 40 : 40}px}
#d .bar .lk{color:#8be38b;display:flex}
#d .url{position:relative;font-family:'Geist Mono',monospace;letter-spacing:-.01em;color:#f5f5f7;white-space:nowrap;overflow:hidden;width:0;animation:type 1.6s steps(${URL_TEXT.length},end) 56.6s forwards}
@keyframes type{to{width:${URL_TEXT.length}ch}}
#d .caret{width:3px;height:1.1em;background:#dfff00;animation:blink .9s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
#d .live{margin-left:auto;display:flex;align-items:center;gap:12px;font-size:${V ? 28 : 26}px;font-weight:600;color:#8be38b;opacity:0;animation:fu .8s cubic-bezier(.16,1,.3,1) 58.4s both}
#d .live:before{content:"";width:14px;height:14px;border-radius:50%;background:#34c759;box-shadow:0 0 18px #34c759}

/* E/F · prices */
#f .ptitle{position:absolute;left:0;right:0;top:${V ? 280 : 96}px;text-align:center;transform-origin:50% 0;animation:settle 1.1s cubic-bezier(.65,0,.35,1) 62s both}
@keyframes settle{from{transform:translateY(${V ? 520 : 300}px) scale(1.35)}to{transform:none}}
#f .list{position:absolute;left:50%;top:${V ? 520 : 300}px;width:${L.list}px;margin-left:-${L.list / 2}px}
#f .row{display:grid;grid-template-columns:${V ? "1fr" : "1fr 260px 300px"};${V ? "grid-template-areas:'n n' 'o w';grid-template-columns:auto 1fr;column-gap:34px;row-gap:2px;" : ""}align-items:baseline;padding:${V ? "16px 0" : "24px 8px"};border-top:1px solid rgba(255,255,255,.13);opacity:0;animation:rowin .9s cubic-bezier(.16,1,.3,1) var(--d) both}
#f .row:last-child{border-bottom:1px solid rgba(255,255,255,.13)}
@keyframes rowin{from{opacity:0;transform:translateY(22px);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
#f .rn{font-size:${L.rowName}px;font-weight:600;letter-spacing:-.02em;${V ? "grid-area:n" : ""}}
#f .ro{font-size:${L.rowOld}px;font-weight:500;color:#6e6e73;${V ? "grid-area:o" : "text-align:right;padding-right:36px"}}
#f .ro s{text-decoration-thickness:2px;text-decoration-color:#8e8e93}
#f .rnw{font-size:${L.rowNew}px;font-weight:700;letter-spacing:-.03em;color:#dfff00;${V ? "grid-area:w" : "text-align:right"}}
#f small{font-size:.5em;font-weight:500;color:#a1a1a6;margin-left:2px}
#f .note{position:absolute;left:0;right:0;top:${V ? 1370 : 968}px;line-height:1.7;text-align:center}

/* G · the work */
#g .gwrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;${V ? "padding:240px 40px 440px;" : "padding-bottom:40px;"}animation:slowpush 6s linear 70s both}
#g .ghead{font-size:${V ? 72 : 76}px}
#g .grid{display:flex;flex-wrap:wrap;justify-content:center;gap:${V ? "22px 18px" : "26px 22px"};width:${V ? 920 : 1760}px;margin-top:${V ? 34 : 40}px}
#g .tile{width:${V ? 290 : 330}px;opacity:0;animation:tilein .8s cubic-bezier(.16,1,.3,1) var(--d) both}
@keyframes tilein{from{opacity:0;transform:translateY(30px) scale(.96);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
#g .tile img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:${V ? 10 : 12}px;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 24px 50px rgba(0,0,0,.6)}
#g figcaption{margin-top:10px;text-align:left;line-height:1.25}
#g figcaption b{display:block;font-size:${V ? 21 : 21}px;font-weight:600;color:#f5f5f7;white-space:nowrap}
#g figcaption span{font-family:'Geist Mono',monospace;font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#86868b}
#g .gsub{font-size:${V ? 56 : 58}px;margin-top:${V ? 34 : 36}px}

/* H · statement */
#h .h1{font-size:${V ? 96 : 132}px}

/* I · end card */
#i .logo{width:${V ? 520 : 420}px;filter:drop-shadow(0 10px 40px rgba(0,0,0,.6))}
#i .push{animation:slowpush 12s linear 78s both}
#i .cta{margin-top:${V ? 44 : 34}px}#i .cta .fu{display:flex;align-items:center;gap:${V ? 26 : 24}px;padding:${V ? "24px 52px 24px 30px" : "20px 50px 20px 28px"};border-radius:999px;background:#dfff00;color:#000;font-size:${V ? 64 : 62}px;font-weight:800;letter-spacing:-.03em;line-height:1;box-shadow:0 0 0 10px rgba(223,255,0,.12),0 30px 80px rgba(223,255,0,.22);animation:fu 1s cubic-bezier(.16,1,.3,1) var(--d) both,ctapulse 1s ease-in-out 81s 9 alternate}
#i .cta small{display:block;font-size:.36em;font-weight:600;letter-spacing:.02em;margin-bottom:6px;opacity:.75}
#i .cta .wa{width:${V ? 84 : 78}px;height:${V ? 84 : 78}px;border-radius:50%;background:#000;color:#dfff00;display:grid;place-items:center;font-size:${V ? 48 : 44}px}
@keyframes ctapulse{from{box-shadow:0 0 0 10px rgba(223,255,0,.12),0 30px 80px rgba(223,255,0,.22)}to{box-shadow:0 0 0 22px rgba(223,255,0,.05),0 30px 90px rgba(223,255,0,.32)}}
.ctabar{position:absolute;right:56px;bottom:40px;display:flex;align-items:center;gap:14px;padding:12px 26px 12px 14px;border-radius:999px;background:rgba(20,20,22,.72);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(12px);font-size:24px;font-weight:500;color:#d2d2d7;opacity:0;animation:fu .8s cubic-bezier(.16,1,.3,1) 48.4s both,hcapout .4s ease-in 75.3s forwards}
.ctabar b{color:#fff;font-weight:700}.ctabar i{width:1px;height:22px;background:rgba(255,255,255,.25);margin:0 6px}
.ctabar .wa{width:40px;height:40px;border-radius:50%;background:#dfff00;color:#000;display:grid;place-items:center;font-size:22px}
#i .contacts{display:flex;${V ? "flex-direction:column;gap:10px;" : "gap:56px;"}margin-top:${V ? 36 : 30}px!important;justify-content:center;margin-top:${V ? 26 : 20}px;font-size:${V ? 36 : 32}px;font-weight:500;color:#d2d2d7}
#i .contacts span b{color:#dfff00;font-weight:600}
#i .ends{margin-top:${V ? 36 : 26}px}
#i .legal{position:absolute;left:0;right:0;bottom:${V ? 450 : 44}px;padding:0 ${V ? 90 : 240}px;text-align:center;font-size:${V ? 22 : 19}px;line-height:1.45;color:#6e6e73}
`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&display=block" rel="stylesheet">
<style>${css}</style></head><body><div class="stage">
<div class="glow"></div>
<div class="bokeh">${bokeh}</div>

${scene("a", 0, 7.55, `<div class="push">
  <div class="eb">${fadeUp(`<span class="eyebrow">Nuuhaven &nbsp;·&nbsp; 2027</span>`, 0.6)}</div>
  <div class="stack">
    <div class="t1 h1"><div>${words([["That business idea"]], 0.5)}</div><div>${words([["you keep"], ["putting off?", "ti po"]], 0.85)}</div></div>
    <div class="t2 h1"><div>${words([["Make 2027 the year"]], 4.15)}</div><div>${words([["you"], ["start it.", "lime"]], 4.55, 0.1)}<i class="uline"></i></div></div>
  </div></div>`)}

<div class="zt"><span>2027</span></div><div class="burst"></div>
${scene("b", 7.9, 47.6, `<div class="glows">${heroGlows}</div><div class="rig"><div class="cam"><div class="orbit">
  <div class="mac"><div class="lid"><div class="screen">${heroScreens("desktop")}${HERO.map(([, t], k) => `<i class="sweep" style="--d:${s3(k ? t : 8.6)}"></i>`).join("")}<div class="glare"></div></div></div><div class="base"></div><div class="shadow"></div></div>
  <div class="iph"><div class="screen">${heroScreens("phone")}<div class="glare"></div></div><div class="island"></div></div>
</div></div></div>
${heroCaps}<div class="cards">${heroCards}</div>`)}

${scene("c", 47.9, 53.6, `<div class="center push" style="position:absolute;inset:0">
  ${fadeUp(`<span class="eyebrow">For new business owners in 2027</span>`, 48.2)}
  <div class="h2" style="margin-top:${V ? 34 : 26}px">${line("Websites from", 48.45)}</div>
  <div class="numwrap"><i class="orb"></i><i class="ring"></i><div class="num">R3,</div></div>
  <div class="h2 sub">${line(`<span class="dim strike">R3,500</span>&nbsp; 10% off <span class="lime">everything.</span>`, 50.4)}</div>
  ${fadeUp(`<p class="body" style="margin-top:${V ? 26 : 18}px">Every Nuuhaven product. Until ${CAMPAIGN.endsLabel}.</p>`, 51)}
</div>`)}

${scene("d", 53.9, 59.6, `<div class="center" style="position:absolute;inset:0">
  ${fadeUp(`<span class="eyebrow">Included with every new website</span>`, 54)}
  <div class="h1" style="margin-top:${V ? 30 : 22}px"><div>${chars([["Free", "lime"], [" hosting."]], 54.2)}</div><div>${chars([["Free", "lime"], [" domain."]], 54.7)}</div></div>
  ${fadeUp(`<p class="body" style="margin-top:${V ? 30 : 22}px">For 12 months.${V ? "<br>" : " "}Your business, live under its own name.</p>`, 55.5)}
  ${fadeUp(`<div class="bar"><span class="lk">${lock}</span><span class="url">${URL_TEXT}</span><span class="caret"></span><span class="live">Live</span></div>`, 56.1)}
  <div class="chips">${["Custom design", "Mobile-ready", "Contact form", "Live in about a week"].map((t, k) => `<span class="chip" style="--d:${s3(58.2 + k * 0.14)}"><i>✓</i>${t}</span>`).join("")}</div>
</div>`)}

${scene("f", 59.9, 69.6, `
  <div class="ptitle"><div class="h2">${line("Everything you need", 60.15)}${line(`to start. <span class="lime">10% off.</span>`, 60.6)}</div></div>
  <div class="list">${priceRows}</div>
  <div class="note">${fadeUp(`<span class="eyebrow" style="color:#86868b">You save on every product ${V ? "<br>" : "&nbsp;·&nbsp; "}Valid until ${CAMPAIGN.endsLabel}</span>`, 65)}</div>`)}

${scene("g", 69.9, 75.35, `<div class="gwrap">
  <div class="h2 ghead">${V ? line(`<span class="lime">10+</span> businesses`, 70.1) + line("already live.", 70.45) : line(`<span class="lime">10+</span> businesses already live.`, 70.1)}</div>
  <div class="grid"><div class="gridin">${siteGrid}</div></div>
  ${fadeUp(`<p class="h2 gsub">They started. <span class="lime">So can you.</span></p>`, 72.4)}
</div>`)}

${scene("h", 75.6, 77.95, `<div class="center" style="position:absolute;inset:0"><div class="h1">
  <div class="slam" style="--d:${s3(76)}">Your idea has waited</div><div class="slam" style="--d:${s3(76.5)}">long enough.</div><div class="slam lime glowtxt" style="--d:${s3(77)}">Start now.</div></div></div><i class="streak"></i>`)}
<div class="iris"></div>

${scene("i", 78, 100, `<div class="center push" style="position:absolute;inset:0">
  ${fadeUp(`<div class="logowrap"><img class="logo" src="${BASE}/images/brand/logo-clean-transparent.png"><i class="lsheen"></i></div>`, 78.05)}
  <div class="h2" style="margin-top:${V ? 30 : 18}px;font-size:${V ? 84 : 88}px">${line(`2027 is <span class="lime">your year.</span>`, 78.6)}</div>
  <div class="body" style="margin-top:${V ? 16 : 10}px;color:#d2d2d7">${line(V ? "Websites from R3,150." : "Websites from R3,150. Free hosting and domain.", 79.1)}${V ? line("Free hosting and domain.", 79.35) : ""}</div>
  <div class="cta">${fadeUp(`<span class="wa">${WA}</span><span><small>WhatsApp us now. Get started this week.</small>067 717 9269</span><i class="tap"></i>`, 80)}</div>
  ${fadeUp(`<div class="contacts"><span>nuuhaven.com<b>/offer</b></span><span>tshepang@nuuhaven.com</span></div>`, 80.7)}
  ${fadeUp(`<span class="eyebrow ends" style="display:block">Season's greetings ${V ? "<br>" : "&nbsp;·&nbsp; "}Offer ends ${CAMPAIGN.endsLabel}</span>`, 81.3)}
</div>
<p class="legal fu" style="--d:${s3(82)}">${LEGAL}</p>`)}

${V ? "" : `<div class="ctabar"><span class="wa">${WA}</span>WhatsApp <b>067 717 9269</b><i></i>nuuhaven.com/offer</div>`}
<div class="grain"></div><div class="vig"></div><div class="fadein"></div><div class="fade"></div>
</div>
<script>
(() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); let s = 99; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = s >>> 24; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); document.querySelector(".grain").style.backgroundImage = "url(" + c.toDataURL() + ")"; })();
window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
window.ready = async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); return [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src); };
</script></body></html>`;
const PAGE = `premium${V ? "-v" : ""}.html`;
fs.writeFileSync(path.join(VDIR, PAGE), html);

// ── Capture and encode (same pipeline as action.mjs, own frame folder) ──
const FRAMES_DIR = path.join(OUT, `__frames-premium${V ? "-v" : ""}`);
const encodeOnly = args.includes("--encode-only");
const previewAt = val("--preview", null);
if (!encodeOnly && !previewAt) fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 300);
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
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: previewAt ? 1 : SCALE, mobile: false });
await send("Page.navigate", { url: `${BASE}/__video/${PAGE}` });
for (let i = 0; i < 240 && !(await ev(`typeof window.ready === "function"`).catch(() => false)); i++) await sleep(250);
console.log("missing images:", JSON.stringify(await ev("window.ready()")));
if (previewAt) {
  for (const t of previewAt.split(",").map(Number)) {
    await ev(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 });
    fs.writeFileSync(path.join(path.dirname(target), `prem${V ? "v" : ""}-${t}.jpg`), Buffer.from(s.result.data, "base64"));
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
  await send("Page.navigate", { url: `${BASE}/__video/encode-premium.html` });
  for (let i = 0; i < 120 && !(await ev(`typeof window.encodeAV === "function"`).catch(() => false)); i++) await sleep(250);
  const vw = W * SCALE, vh = H * SCALE, t1 = Date.now();
  const res = await ev(`encodeAV(${FRAMES}, ${FPS}, ${vw}, ${vh}, "${BASE}/${path.basename(FRAMES_DIR)}", ${vw >= 3840 ? 40_000_000 : 16_000_000}, ${DURATION})`);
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
