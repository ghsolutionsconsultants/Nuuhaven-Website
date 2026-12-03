// The cinematic cut of the 2027 New Business Owner campaign: 44 s, 4K, with an
// original synthesised soundtrack (soundtrack.js). Same pipeline as render.mjs:
// CSS-animated scenes, frame-by-frame capture, Chrome's own H.264 + AAC encoders.
//
//   node --experimental-strip-types scripts/video/cinematic.mjs out.mp4 [--scale 2] [--shots DIR] [--preview 6.5,12] [--encode-only]
// Needs the built site served at http://localhost:3031 (it reads /images and
// writes its working files under out/__video and out/__frames2, so don't
// rebuild while it runs). --shots points at full-resolution homepage captures
// named <id>-desktop.jpg / <id>-phone.jpg (see capture-sites.mjs).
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
const target = path.resolve(args.find((a) => a.endsWith(".mp4")) || path.join(ROOT, "nuuhaven-2027-cinematic.mp4"));
const FPS = 30, DURATION = 44, W = 1920, H = 1080;
const SCALE = Number(val("--scale", 2));
const FRAMES = Number(val("--frames", DURATION * FPS));
const SHOTS = val("--shots", null);
const BASE = "http://localhost:3031";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const VDIR = path.join(OUT, "__video");
fs.mkdirSync(path.join(VDIR, "shots"), { recursive: true });
for (const f of ["encode-av.html", "mux.js", "soundtrack.js"]) fs.copyFileSync(path.join(HERE, f), path.join(VDIR, f));
const SITES = [
  ["consoledealers", "Console Dealers", "Gaming marketplace"],
  ["zante", "Zante Beauty", "Online hair store"],
  ["nucleus", "Nucleus Systems", "Digital trust assurance"],
  ["45one", "45one", "Football content platform"],
  ["drnontu", "Dr Nontu", "Medical practice"],
  ["omn", "Outdoor Movie Nights", "Events & entertainment"],
  ["hlophe", "Hlophe Outdoor Media", "Township advertising"],
  ["lona", "Lona Premium Shuttles", "Premium transport"],
  ["cta", "Code Trust Assurance", "Software assurance standard"],
  ["dtff", "Digital Trust Futures", "Non-profit foundation"],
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
let seed = 7;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const f2 = (n) => n.toFixed(2);

const flakes = (n, big) => Array.from({ length: n }, () => {
  const s = big ? 18 + rnd() * 26 : rnd() < 0.85 ? 3 + rnd() * 5 : 8 + rnd() * 6;
  const dur = big ? 6 + rnd() * 4 : 8 + rnd() * 9;
  return `<i class="fl" style="left:${f2(rnd() * 100)}%;width:${f2(s)}px;height:${f2(s)}px;opacity:${big ? 0.35 : f2(0.5 + rnd() * 0.45)};${big ? "filter:blur(6px);" : s > 7 ? "filter:blur(1.5px);" : ""}animation-duration:${f2(dur)}s,${f2(3 + rnd() * 3)}s;animation-delay:-${f2(rnd() * dur)}s,-${f2(rnd() * 3)}s"></i>`;
}).join("");
const fireworks = (cx, cy, t, n, hue) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * 360 + rnd() * 8, d = 180 + rnd() * 140;
  return `<i class="fw" style="left:${cx}px;top:${cy}px;--a:${f2(a)}deg;--d:${f2(d)}px;--c:${hue};animation-delay:${t}s"></i>`;
}).join("");
const sparkTrail = (t0, dur, y, dir) => Array.from({ length: 46 }, (_, i) => {
  const u = i / 46, x = dir > 0 ? -200 + u * 2300 : 2100 - u * 2300;
  return `<i class="sp" style="left:${f2(x)}px;top:${f2(y + 70 + Math.sin(u * 9) * 18)}px;animation-delay:${f2(t0 + u * dur + 0.2)}s;--c:${["#ffd34d", "#fff", "#dfff00", "#7ee0ff"][i % 4]}"></i>`;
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

const priceRows = [
  ["Essential website", "essential"], ["Professional website", "multi"], ["Enterprise website", "enterprise", "+"],
  ["Brand identity pack", "brand-basic"], ["LinkedIn page management", "linkedin"],
].map(([t, id, plus = ""], i) => {
  const p = P[id], mo = p.monthly ? "<small>/mo</small>" : plus, d = 20.4 + i * 0.5;
  return `<div class="row" style="animation-delay:${f2(d)}s"><span class="rn">${t}</span><span class="rp"><b class="old" style="animation-delay:${f2(d + 0.5)}s">${R(p.min)}${mo}</b><b class="new" style="animation-delay:${f2(d + 0.5)}s">${F(p.min)}${mo}</b></span></div>`;
}).join("");

const CUTS = [26, 27, 28, 29, 30, 30.5, 31, 31.5, 32, 32.5, 34];
const montage = SITES.map(([id, name, kind], i) => `<div class="cut" style="animation-delay:${CUTS[i]}s;animation-duration:${CUTS[i + 1] - CUTS[i]}s">
    <div class="laptop"><div class="lscreen"><img src="${shot(id, "desktop")}"></div><div class="lbase"></div></div>
    <div class="phone"><div class="pscreen"><img src="${shot(id, "phone")}"></div></div>
    <div class="label"><span class="ln">${String(i + 1).padStart(2, "0")}</span><b>${name}</b><em>${kind}</em></div></div>`).join("");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&family=Instrument+Serif:ital@0;1&display=block" rel="stylesheet">
<style>
@property --n { syntax: '<integer>'; initial-value: 0; inherits: false; }
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#000;color:#fff;font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.stage{position:absolute;inset:0;overflow:hidden;filter:contrast(1.06) saturate(1.12)}
.serif{font-family:'Instrument Serif',serif;font-weight:400}
.night{position:absolute;inset:0;background:radial-gradient(70% 60% at 50% 120%,rgba(31,122,77,.35),transparent 70%),radial-gradient(60% 60% at 85% -10%,rgba(214,40,57,.28),transparent 65%),linear-gradient(180deg,#040a14,#020403 60%,#04100a)}
.fl{position:absolute;top:-40px;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 42%,rgba(255,255,255,0) 70%);animation:fall linear infinite,sway ease-in-out infinite alternate}
@keyframes fall{from{transform:translateY(-60px)}to{transform:translateY(1160px)}}
@keyframes sway{from{margin-left:-16px}to{margin-left:16px}}
.fg .fl{animation-name:fallfast,sway}
@keyframes fallfast{from{transform:translateY(-80px) scale(1)}to{transform:translateY(1200px) scale(1.2)}}
.leak{position:absolute;width:1400px;height:1400px;border-radius:50%;mix-blend-mode:screen;filter:blur(40px);opacity:0}
.leak.a{left:-500px;top:-600px;background:radial-gradient(circle,rgba(255,140,60,.55),rgba(255,60,80,.15) 45%,transparent 70%);animation:leakA 11s ease-in-out infinite alternate}
.leak.b{right:-600px;bottom:-700px;background:radial-gradient(circle,rgba(255,80,160,.35),rgba(120,80,255,.12) 45%,transparent 70%);animation:leakB 13s ease-in-out infinite alternate}
@keyframes leakA{0%{opacity:.15;transform:translate(0,0)}50%{opacity:.5}100%{opacity:.25;transform:translate(260px,120px)}}
@keyframes leakB{0%{opacity:.1;transform:translate(0,0)}50%{opacity:.4}100%{opacity:.2;transform:translate(-220px,-160px)}}
.grain{position:absolute;inset:-100px;opacity:.11;mix-blend-mode:overlay;background-size:256px 256px;animation:grain .5s steps(6) infinite}
@keyframes grain{0%{transform:translate(0,0)}20%{transform:translate(-37px,21px)}40%{transform:translate(28px,-44px)}60%{transform:translate(-51px,-12px)}80%{transform:translate(43px,38px)}100%{transform:translate(0,0)}}
.vig{position:absolute;inset:0;background:radial-gradient(75% 75% at 50% 50%,transparent 55%,rgba(0,0,0,.7))}
.bars{position:absolute;inset:0;pointer-events:none}
.bars:before,.bars:after{content:"";position:absolute;left:0;right:0;height:68px;background:#000;z-index:2}
.bars:before{top:0}.bars:after{bottom:0}
.flash{position:absolute;inset:0;background:#fff;opacity:0;animation:flash .55s ease-out 6s both}
@keyframes flash{0%{opacity:0}8%{opacity:.95}100%{opacity:0}}
.fade{position:absolute;inset:0;background:#000;opacity:0;animation:fadeEnd 1.6s ease-in 42.4s both}
@keyframes fadeEnd{to{opacity:1}}
.garland{position:absolute;left:0;top:68px;z-index:1;opacity:0;animation:fin .8s ease 6.4s both}
.gb{animation:gb 2.4s steps(2,end) infinite}
@keyframes gb{0%,100%{opacity:1}50%{opacity:.45}}
.sc{position:absolute;inset:0;opacity:0;animation:fin .5s ease var(--a) both,fout .5s ease var(--b) forwards}
.sc.hard{animation:fin .01s linear var(--a) both,fout .01s linear var(--b) forwards}
@keyframes fin{from{opacity:0}to{opacity:1}}
@keyframes fout{from{opacity:1}to{opacity:0}}
.up{opacity:0;animation:up 1s cubic-bezier(.16,1,.3,1) both}
@keyframes up{from{opacity:0;transform:translateY(46px);filter:blur(10px)}to{opacity:1;transform:none;filter:blur(0)}}
.slam{opacity:0;display:block;animation:slam .55s cubic-bezier(.2,1.3,.4,1) both}
@keyframes slam{from{opacity:0;transform:scale(1.6) translateX(-40px);filter:blur(18px)}60%{opacity:1}to{opacity:1;transform:none;filter:blur(0)}}
.eyebrow{display:inline-flex;gap:12px;align-items:center;font-family:'Geist Mono';font-size:22px;letter-spacing:.24em;text-transform:uppercase;color:#ffd34d;padding:12px 22px;border-radius:999px;background:rgba(245,197,66,.08);border:1px solid rgba(245,197,66,.35)}
.sweep{display:inline-block;background:linear-gradient(100deg,#fff 0 42%,#fff3a0 48%,#dfff00 50%,#fff3a0 52%,#fff 58% 100%);background-size:320% 100%;background-position:100% 0;-webkit-background-clip:text;background-clip:text;color:transparent;animation:shine 1.8s ease-in-out var(--s) both}
@keyframes shine{from{background-position:100% 0}to{background-position:0 0}}
.red{color:#ff8a96}.gold{color:#ffd34d}.lime{color:#dfff00;text-shadow:0 0 40px rgba(223,255,0,.45)}
.logo{position:relative;aspect-ratio:4521/1644}.logo img{position:absolute;inset:0;width:100%;height:100%}
#s0{display:grid;place-items:center}
#s0 .loc{font-family:'Geist Mono';font-size:26px;letter-spacing:.5em;color:rgba(255,255,255,.85);text-transform:uppercase;opacity:0;animation:locin 2.4s ease .8s both}
@keyframes locin{0%{opacity:0;letter-spacing:.9em}100%{opacity:1;letter-spacing:.5em}}
.num{position:absolute;left:50%;top:50%;font-weight:900;font-size:520px;line-height:1;color:#dfff00;text-shadow:0 0 80px rgba(223,255,0,.6),0 0 200px rgba(223,255,0,.3);opacity:0;transform:translate(-50%,-50%);animation:num .667s cubic-bezier(.2,.9,.3,1) both}
@keyframes num{0%{opacity:0;transform:translate(-50%,-50%) scale(1.9);filter:blur(20px)}25%{opacity:1;filter:blur(0)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(.9)}}
.ring{position:absolute;left:50%;top:50%;width:700px;height:700px;margin:-350px;border-radius:50%;border:3px solid rgba(223,255,0,.6);opacity:0;animation:ring .667s ease-out both}
@keyframes ring{0%{opacity:0;transform:scale(.4)}8%{opacity:.9}100%{opacity:0;transform:scale(1.4)}}
.fw{position:absolute;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:var(--c);box-shadow:0 0 12px var(--c),0 0 30px var(--c);opacity:0;animation:fw 1.9s cubic-bezier(.12,.75,.25,1) both}
@keyframes fw{0%{opacity:0;transform:translate(0,0) scale(1.4)}3%{opacity:1}70%{opacity:.9}100%{opacity:0;transform:translate(calc(cos(var(--a)) * var(--d)),calc(sin(var(--a)) * var(--d) + 120px)) scale(.4)}}
#s2{display:grid;place-items:center;align-content:center;gap:56px}
#s2 .logo{animation:logoin 1.8s cubic-bezier(.16,1,.3,1) 6s both}
@keyframes logoin{from{opacity:0;transform:scale(1.35);filter:blur(24px) brightness(2)}to{opacity:1;transform:scale(1);filter:blur(0) brightness(1) drop-shadow(0 0 50px rgba(223,255,0,.35))}}
.flare{position:absolute;left:-30%;top:50%;width:160%;height:8px;margin-top:-90px;background:linear-gradient(90deg,transparent,rgba(120,190,255,0) 20%,rgba(160,210,255,.9) 50%,rgba(120,190,255,0) 80%,transparent);filter:blur(2px);box-shadow:0 0 30px rgba(140,200,255,.8);opacity:0;animation:flare 1.6s ease-out 6.15s both}
@keyframes flare{0%{opacity:0;transform:translateX(-40%) scaleY(.4)}20%{opacity:1}100%{opacity:0;transform:translateX(40%) scaleY(1.4)}}
.sleigh{position:absolute;width:640px;opacity:0;z-index:1}.sleigh svg{width:100%;height:auto;display:block;overflow:visible}
.rd-leg{transform-box:fill-box;transform-origin:50% 0}
.rd-a{animation:gal .34s ease-in-out infinite alternate}.rd-b{animation:gal .34s ease-in-out infinite alternate-reverse}
@keyframes gal{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
.sl1{top:120px;animation:fly1 4.2s linear 6.6s both}
@keyframes fly1{0%{opacity:1;transform:translate(-720px,40px) rotate(-4deg)}50%{transform:translate(700px,-24px) rotate(3deg)}100%{opacity:1;transform:translate(2150px,10px) rotate(-2deg)}}
.sl2{top:110px;animation:fly2 4.4s linear 38.6s both}
@keyframes fly2{0%{opacity:1;transform:translate(2150px,20px) scaleX(-1)}50%{transform:translate(700px,-20px) scaleX(-1)}100%{opacity:1;transform:translate(-720px,0) scaleX(-1)}}
.sp{position:absolute;width:6px;height:6px;border-radius:50%;background:var(--c);box-shadow:0 0 10px var(--c);opacity:0;animation:sp 1.3s ease-out both}
@keyframes sp{0%{opacity:0;transform:translateY(0) scale(1.3)}6%{opacity:1}100%{opacity:0;transform:translateY(60px) scale(.3)}}
#s3 .treeimg{position:absolute;right:0;top:0;bottom:0;width:58%;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 28%)}
#s3 .treeimg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 40%;animation:push 4.6s linear 9.9s both}
@keyframes push{from{transform:scale(1.02) translateX(20px)}to{transform:scale(1.16) translateX(-30px)}}
#s3 .copy{position:absolute;left:120px;top:250px;width:1000px}
#s3 h1{font-weight:900;font-size:104px;letter-spacing:-.04em;line-height:.98;margin-top:30px}
#s3 h1 .serif{font-style:italic;letter-spacing:-.01em;font-size:1.08em}
#s4{perspective:1600px}
.giftwrap{position:absolute;left:50%;top:600px;width:360px;height:360px;margin-left:-180px;transform-style:preserve-3d;animation:gshift .9s cubic-bezier(.65,0,.35,1) 16.3s both}
@keyframes gshift{to{transform:translate(-540px,-40px) scale(.62)}}
.box{position:absolute;inset:0;transform-style:preserve-3d;animation:spin 6s linear 14s both}
@keyframes spin{from{transform:rotateX(-18deg) rotateY(-30deg)}to{transform:rotateX(-18deg) rotateY(30deg)}}
.face{position:absolute;width:360px;height:300px;top:60px;background:linear-gradient(135deg,#ef3b4d,#8e1222);border:1px solid rgba(255,255,255,.15)}
.face:before{content:"";position:absolute;left:50%;top:0;bottom:0;width:46px;margin-left:-23px;background:linear-gradient(90deg,#c9961a,#ffe27a,#c9961a)}
.f1{transform:translateZ(180px)}.f2{transform:rotateY(90deg) translateZ(180px)}.f3{transform:rotateY(180deg) translateZ(180px)}.f4{transform:rotateY(-90deg) translateZ(180px)}
.lid{position:absolute;left:-14px;top:30px;width:388px;height:388px;transform-style:preserve-3d;animation:lid 1s cubic-bezier(.3,1.4,.5,1) 14.6s both}
@keyframes lid{to{transform:translateY(-420px) rotateX(18deg) rotateZ(-22deg);opacity:0}}
.lid .top{position:absolute;inset:0;transform:rotateX(90deg) translateZ(14px);background:linear-gradient(135deg,#ff6b7a,#a3172a)}
.lid .top:before,.lid .top:after{content:"";position:absolute;background:linear-gradient(90deg,#c9961a,#ffe27a,#c9961a)}
.lid .top:before{left:50%;top:0;bottom:0;width:46px;margin-left:-23px}.lid .top:after{top:50%;left:0;right:0;height:46px;margin-top:-23px}
.bow{position:absolute;left:50%;top:-96px;width:210px;margin-left:-105px;font-size:150px;line-height:1;text-align:center;filter:drop-shadow(0 10px 20px rgba(0,0,0,.4))}
.rays{position:absolute;left:50%;top:560px;width:1600px;height:1600px;margin:-800px;background:repeating-conic-gradient(from 0deg,rgba(255,220,140,.32) 0 6deg,transparent 6deg 18deg);-webkit-mask-image:radial-gradient(circle,#000 10%,transparent 60%);opacity:0;animation:rays 5.4s ease-out 14.6s both}
@keyframes rays{0%{opacity:0;transform:scale(.2) rotate(0)}15%{opacity:1}100%{opacity:.55;transform:scale(1) rotate(40deg)}}
.big10{position:absolute;left:0;right:0;top:170px;text-align:center;opacity:0;animation:rise 1.1s cubic-bezier(.16,1,.3,1) 14.8s both,gshift2 .9s cubic-bezier(.65,0,.35,1) 16.3s forwards}
@keyframes rise{from{opacity:0;transform:translateY(260px) scale(.4);filter:blur(16px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes gshift2{to{transform:translate(-540px,0) scale(.72)}}
.big10 b{display:block;font-size:330px;font-weight:900;letter-spacing:-.05em;line-height:.85;background:linear-gradient(180deg,#fff6c8,#ffd34d 55%,#c48d0e);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 0 40px rgba(255,211,77,.45))}
.big10 span{display:block;font-family:'Geist Mono';font-size:34px;letter-spacing:.3em;margin-top:18px;color:#fff}
.cards{position:absolute;right:120px;top:240px;display:grid;gap:30px;perspective:1400px}
.card{width:800px;padding:34px 44px;border-radius:28px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(6px);display:grid;grid-template-columns:300px 1fr;align-items:center;opacity:0;transform-origin:left center;animation:flip .9s cubic-bezier(.2,1.2,.4,1) both}
@keyframes flip{from{opacity:0;transform:rotateY(80deg) translateX(80px)}to{opacity:1;transform:none}}
.card b{font-size:96px;font-weight:900;letter-spacing:-.04em;color:#ffd34d;line-height:1}
.card span{font-size:38px;font-weight:700;line-height:1.15}.card small{display:block;font-size:24px;color:rgba(255,255,255,.7);font-weight:400;margin-top:6px}
#s5{display:grid;align-content:center;justify-items:center;gap:40px}
#s5 h2{font-size:92px;font-weight:900;letter-spacing:-.04em}
.list{width:1380px;border-radius:32px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);padding:20px 56px;box-shadow:0 60px 140px rgba(0,0,0,.6)}
.row{display:grid;grid-template-columns:1fr 520px;align-items:center;padding:22px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:42px;opacity:0;animation:up .8s cubic-bezier(.16,1,.3,1) both}
.row:last-child{border-bottom:0}.rn{font-weight:600}
.rp{display:grid;grid-template-columns:240px 280px;align-items:center;height:64px}
.rp b{font-weight:900;white-space:nowrap;line-height:64px}.rp small{font-size:.55em;opacity:.8}
.old{position:relative;justify-self:start;font-size:38px;color:rgba(255,255,255,.5);font-weight:600!important;animation:dim .5s ease both}
.old:after{content:"";position:absolute;left:-4px;right:-4px;top:50%;height:3px;background:#ff5a6a;transform-origin:left;transform:scaleX(0);animation:strike .45s ease forwards;animation-delay:inherit}
@keyframes dim{from{color:#fff}to{color:rgba(255,255,255,.45)}}
@keyframes strike{to{transform:scaleX(1)}}
.new{font-size:54px;color:#ffd34d;text-shadow:0 0 30px rgba(255,211,77,.5);opacity:0;animation:in .55s cubic-bezier(.2,1.3,.4,1) both}
@keyframes in{from{opacity:0;transform:translateX(-30px) scale(.8);filter:blur(8px)}to{opacity:1;transform:none;filter:blur(0)}}
.tag{font-family:'Geist Mono';font-size:24px;letter-spacing:.2em;color:#ff8a96;text-transform:uppercase}
#s6{display:grid;place-items:center;align-content:center;text-align:center}
.count{font-weight:900;font-size:360px;letter-spacing:-.06em;line-height:.85;counter-reset:n var(--n);animation:count 1.2s cubic-bezier(.2,.8,.3,1) 24.1s both;background:linear-gradient(180deg,#fff,#dfff00);-webkit-background-clip:text;color:transparent}
.count:before{content:counter(n)}
@keyframes count{from{--n:0}to{--n:10}}
.count i{font-style:normal}
#s6 p{font-size:64px;font-weight:300;margin-top:10px;letter-spacing:-.01em}
#s6 p em{font-family:'Instrument Serif';font-style:italic;font-size:1.15em;color:#ffd34d}
#s6 .zoom{animation:slowzoom 2.2s linear 24s both}
@keyframes slowzoom{from{transform:scale(.96)}to{transform:scale(1.04)}}
.cut{position:absolute;inset:0;opacity:0;animation-name:cut;animation-timing-function:linear}
@keyframes cut{from{opacity:1;transform:scale(1.05)}to{opacity:1;transform:scale(1)}}
.cut:before{content:"";position:absolute;inset:0;background:radial-gradient(60% 60% at 45% 50%,rgba(223,255,0,.08),transparent 70%)}
.laptop{position:absolute;left:150px;top:116px;width:1150px}
.lscreen{position:relative;padding:22px 22px 26px;border-radius:26px 26px 10px 10px;background:#0c0c0e;border:2px solid #2a2a30;box-shadow:0 60px 120px rgba(0,0,0,.7)}
.lscreen img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:6px}
.lbase{height:26px;margin:0 -70px;border-radius:0 0 30px 30px;background:linear-gradient(180deg,#3a3a42,#17171b)}
.phone{position:absolute;left:1340px;top:190px;width:320px;padding:14px;border-radius:52px;background:#0c0c0e;border:2px solid #2a2a30;box-shadow:0 50px 100px rgba(0,0,0,.75);transform:rotate(4deg)}
.pscreen{border-radius:40px;overflow:hidden}.pscreen img{display:block;width:100%;aspect-ratio:390/760;object-fit:cover;object-position:top}
.label{position:absolute;left:150px;bottom:92px;display:flex;align-items:baseline;gap:22px;padding:10px 22px 10px 0}
.label .ln{font-family:'Geist Mono';font-size:26px;color:#dfff00}
.label b{font-size:48px;font-weight:800;letter-spacing:-.02em}
.label em{font-style:normal;font-family:'Geist Mono';font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.7)}
.stamp{position:absolute;right:120px;bottom:88px;text-align:right;font-family:'Geist Mono';font-size:22px;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.75)}
.stamp b{display:block;font-family:Geist;font-size:56px;letter-spacing:-.02em;color:#fff;text-transform:none}
#s8{display:grid;place-items:center;align-content:center;text-align:center;gap:30px}
#s8 .beam{position:absolute;left:50%;top:-200px;width:900px;height:1500px;margin-left:-450px;background:radial-gradient(50% 60% at 50% 40%,rgba(223,255,0,.12),transparent 70%);animation:fin 1.2s ease 34s both}
#s8 h2{font-size:150px;font-weight:900;letter-spacing:-.05em;line-height:.95}
#s8 p{font-family:'Geist Mono';font-size:28px;letter-spacing:.24em;text-transform:uppercase;color:rgba(255,255,255,.8)}
#s9{display:grid;align-content:center;justify-items:center;text-align:center;gap:26px}
#s9 h2{font-size:104px;font-weight:900;letter-spacing:-.04em;line-height:1}
#s9 .url{font-size:84px;font-weight:900;letter-spacing:-.02em}
.chips{display:flex;gap:22px}.chip{font-size:34px;font-weight:700;padding:18px 32px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06)}
.chip.wa{background:#25d366;color:#04210f;border-color:#25d366}
.santa{position:absolute;right:110px;bottom:70px;width:260px;opacity:0;animation:up 1s cubic-bezier(.16,1,.3,1) 39.2s both}
.santa svg{width:100%;height:auto;overflow:visible}.santa .sc-chute{display:none}
.santa .sc-arm-r{transform-origin:69px 51px;animation:wave .42s ease-in-out infinite alternate}
@keyframes wave{from{transform:rotate(-104deg)}to{transform:rotate(-146deg)}}
.santa .sc-eyes{transform-origin:50px 29.5px;animation:blink 3.2s infinite}
@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
</style></head><body><div class="stage">
<div class="night"></div><div class="leak a"></div><div class="leak b"></div>
<div class="flakes">${flakes(170, false)}</div>
<section class="sc" id="s0" style="--a:0s;--b:3.6s"><div class="loc">Johannesburg · December 2026</div></section>
<section class="sc hard" id="s1" style="--a:3.9s;--b:6.05s">
  <div class="ring" style="animation-delay:4s"></div><div class="num" style="animation-delay:4s">3</div>
  <div class="ring" style="animation-delay:4.667s"></div><div class="num" style="animation-delay:4.667s">2</div>
  <div class="ring" style="animation-delay:5.333s"></div><div class="num" style="animation-delay:5.333s">1</div>
</section>
<div>${fireworks(560, 360, 6.0, 44, "#ffd34d")}${fireworks(1360, 300, 6.25, 44, "#ff6b78")}${fireworks(960, 260, 6.55, 52, "#dfff00")}${fireworks(300, 520, 7.0, 34, "#7ee0ff")}${fireworks(1650, 560, 7.3, 34, "#ff9ae0")}</div>
<section class="sc" id="s2" style="--a:5.95s;--b:9.9s"><div class="flare"></div>${logo(1180)}<div class="eyebrow up" style="animation-delay:7.5s">🎄 Season's greetings from Nuuhaven</div></section>
<div class="sleigh sl1">${sleighSvg(true)}</div>${sparkTrail(6.6, 4.2, 120, 1)}
<section class="sc" id="s3" style="--a:9.9s;--b:14s">
  <div class="treeimg"><img src="${BASE}/images/festive/tree-3d.jpg"></div>
  <div class="copy"><div class="eyebrow up" style="animation-delay:10.05s">The ${CAMPAIGN.name} campaign</div>
    <h1><span class="slam" style="animation-delay:10.25s">Starting a business</span><span class="slam" style="animation-delay:10.75s">in 2027?</span><span class="slam red" style="animation-delay:11.5s"><span class="serif">The gifts</span> are on us.</span></h1></div>
</section>
<section class="sc" id="s4" style="--a:14s;--b:20s">
  <div class="rays"></div>
  <div class="giftwrap"><div class="box"><div class="face f1"></div><div class="face f2"></div><div class="face f3"></div><div class="face f4"></div><div class="lid"><div class="top"></div><div class="bow">🎀</div></div></div></div>
  <div class="big10"><b>10%</b><span>Off every product</span></div>
  <div class="cards">
    <div class="card" style="animation-delay:16.9s"><b>FREE</b><span>Website hosting<small>Fast, secure hosting for 12 months</small></span></div>
    <div class="card" style="animation-delay:17.5s"><b>FREE</b><span>Domain name<small>Your business name online, 12 months</small></span></div>
    <div class="card" style="animation-delay:18.1s"><b>2027</b><span>New Business Owner<small>Ends ${CAMPAIGN.endsLabel}</small></span></div>
  </div>
</section>
<section class="sc" id="s5" style="--a:20s;--b:24s"><div class="tag up" style="animation-delay:20.05s">Festive prices</div><h2 class="up" style="animation-delay:20.15s">Every product, <span class="gold">10% off.</span></h2><div class="list">${priceRows}</div></section>
<section class="sc" id="s6" style="--a:24s;--b:26s"><div class="zoom"><div class="count"><i>+</i></div><p>websites in <em>the past 6 months alone.</em></p></div></section>
<section class="sc hard" id="s7" style="--a:26s;--b:34s">${montage}<div class="stamp">Built by Nuuhaven<b>10+ live websites</b></div></section>
<section class="sc" id="s8" style="--a:34s;--b:38s"><div class="beam"></div>
  <h2><span class="slam" style="animation-delay:34.15s">Nobody builds websites</span><span class="slam lime" style="animation-delay:34.75s">like Nuuhaven.</span></h2>
  <p class="up" style="animation-delay:35.9s">Custom-built · No templates · Every one live</p></section>
<section class="sc" id="s9" style="--a:38s;--b:60s">
  ${logo(560, "opacity:0;animation:up 1s cubic-bezier(.16,1,.3,1) 38.2s both")}
  <div class="eyebrow up" style="animation-delay:38.5s">Offer ends ${CAMPAIGN.endsLabel}</div>
  <h2 class="up" style="animation-delay:38.8s">10% off. <span class="red">Hosting & domain free.</span></h2>
  <div class="url up" style="animation-delay:39.3s"><span class="sweep" style="--s:40.2s">nuuhaven.com/offer</span></div>
  <div class="chips up" style="animation-delay:39.7s"><span class="chip wa">WhatsApp 067 717 9269</span><span class="chip">tshepang@nuuhaven.com</span></div>
</section>
<div class="sleigh sl2">${sleighSvg(false)}</div>${sparkTrail(38.6, 4.4, 110, -1)}
<div class="santa">${SANTA_SVG}</div>
<div class="flash"></div><div class="fg flakes">${flakes(14, true)}</div>${garland}
<div class="grain"></div><div class="vig"></div><div class="bars"></div><div class="fade"></div>
</div>
<script>
(() => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); const d = g.createImageData(256, 256); let s = 99; for (let i = 0; i < d.data.length; i += 4) { s = (s * 1664525 + 1013904223) >>> 0; const v = s >>> 24; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); document.querySelector(".grain").style.backgroundImage = "url(" + c.toDataURL() + ")"; })();
window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
window.ready = async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); return [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src); };
</script></body></html>`;
fs.writeFileSync(path.join(VDIR, "cinematic.html"), html);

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
await send("Page.navigate", { url: `${BASE}/__video/cinematic.html` });
for (let i = 0; i < 240 && !(await ev(`typeof window.ready === "function"`).catch(() => false)); i++) await sleep(250);
console.log("missing images:", JSON.stringify(await ev("window.ready()")));
if (previewAt) {
  for (const t of previewAt.split(",").map(Number)) {
    await ev(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    fs.writeFileSync(path.join(path.dirname(target), `cine-${t}.jpg`), Buffer.from(s.result.data, "base64"));
  }
  console.log("previews written");
  done();
} else {
  const t0 = Date.now();
  for (let i = 0; i < (encodeOnly ? 0 : FRAMES); i++) {
    await ev(`seek(${(i / FPS).toFixed(5)}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const s = await send("Page.captureScreenshot", { format: "jpeg", quality: 94 });
    fs.writeFileSync(path.join(FRAMES_DIR, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(s.result.data, "base64"));
    if (i % 120 === 0) console.log(`frame ${i}/${FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
  await send("Emulation.clearDeviceMetricsOverride");
  await send("Page.navigate", { url: `${BASE}/__video/encode-av.html` });
  await sleep(1500);
  const vw = W * SCALE, vh = H * SCALE, t1 = Date.now();
  const res = await ev(`encodeAV(${FRAMES}, ${FPS}, ${vw}, ${vh}, "${BASE}/__frames2", ${vw >= 3840 ? 36_000_000 : 14_000_000}, ${DURATION})`);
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
