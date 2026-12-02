// Renders the festive campaign video to an MP4 with Chrome alone (no ffmpeg):
// the scenes are a CSS-animated page, each frame is captured by seeking every
// animation to its time, and Chrome's built-in H.264 encoder (WebCodecs) does
// the compression. Needs the static site served at http://localhost:3031
// (python3 nuuserve.py out 3031) after `npm run build`.
//
//   node --experimental-strip-types scripts/video/render.mjs [out.mp4] [--fps 30] [--scale 2] [--frames N]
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
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const target = args.find((a) => a.endsWith(".mp4")) || path.join(ROOT, "nuuhaven-2027-campaign.mp4");
const FPS = opt("--fps", 30);
const SCALE = opt("--scale", 2); // 1920x1080 layout x2 = 3840x2160 (4K)
const DURATION = 30;
const FRAMES = opt("--frames", DURATION * FPS);
const W = 1920, H = 1080;
const BASE = "http://localhost:3031";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

// ── scene composition ───────────────────────────────────────────────────────
const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const r = (n) => "R" + Math.round(n).toLocaleString("en-US");
const fest = (n) => r(n * (1 - CAMPAIGN.discount));
let seed = 11;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);

const flakes = Array.from({ length: 150 }, (_, i) => {
  const s = rnd() < 0.85 ? 3 + rnd() * 5 : 10 + rnd() * 10;
  const dur = 7 + rnd() * 8 - (s > 9 ? 2 : 0);
  return `<i class="fl" style="left:${(rnd() * 100).toFixed(2)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:${s > 9 ? 0.35 : 0.55 + rnd() * 0.4};animation-duration:${dur.toFixed(2)}s,${(3 + rnd() * 3).toFixed(2)}s;animation-delay:-${(rnd() * dur).toFixed(2)}s,-${(rnd() * 3).toFixed(2)}s;${s > 9 ? "filter:blur(2px);" : ""}"></i>`;
}).join("");
const bokeh = Array.from({ length: 20 }, () => {
  const c = ["255,179,92", "255,107,107", "125,211,255", "255,224,138", "157,255,154"][(rnd() * 5) | 0];
  const s = 60 + rnd() * 140;
  return `<i class="bk" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;width:${s.toFixed(0)}px;height:${s.toFixed(0)}px;background:radial-gradient(circle,rgba(${c},.55),rgba(${c},0) 70%);animation-delay:-${(rnd() * 6).toFixed(2)}s"></i>`;
}).join("");
const garland = (() => {
  const span = 130, cols = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0", "#dfff00"];
  let d = "", bulbs = "", n = 0;
  for (let i = 0; i <= W / span; i++) {
    const x0 = i * span;
    d += `M${x0} 2 Q${x0 + span / 2} 34 ${x0 + span} 2 `;
    for (const u of [0.2, 0.5, 0.8]) {
      const x = x0 + span * u, y = 2 + 2 * (1 - u) * u * 32, c = cols[n % cols.length];
      bulbs += `<g style="animation-delay:-${((n * 0.37) % 2.4).toFixed(2)}s" class="gb"><circle cx="${x}" cy="${y + 12}" r="13" fill="${c}" opacity=".28"/><rect x="${x - 3}" y="${y}" width="6" height="6" rx="1.5" fill="#222"/><ellipse cx="${x}" cy="${y + 13}" rx="5.4" ry="8" fill="${c}"/></g>`;
      n++;
    }
  }
  return `<svg class="garland" viewBox="0 0 ${W} 60" width="${W}" height="60"><path d="${d}" stroke="#1d3b2a" stroke-width="2.4" fill="none"/>${bulbs}</svg>`;
})();
const logo = (w) => `<div class="logo" style="width:${w}px"><img src="${BASE}/images/brand/logo-transparent.png"><img src="${BASE}/images/festive/logo-festive.svg"></div>`;

const rows = [
  ["Essential website", "essential"],
  ["Professional website", "multi"],
  ["Enterprise website", "enterprise", "", "+"],
  ["Brand identity pack", "brand-basic"],
  ["LinkedIn page management", "linkedin"],
].map(([t, id, pre = "", plus = ""], i) => {
  const p = P[id];
  const mo = (p.monthly ? "<small>/mo</small>" : "") + plus;
  const d = 16.2 + i * 0.45;
  return `<div class="row" style="animation-delay:${d}s"><span class="rn">${t}</span><span class="ru" style="--d:${d + 0.55}s">${pre}${r(p.min)}${mo}</span><span class="rf" style="animation-delay:${d + 0.85}s">${pre}${fest(p.min)}${mo}</span></div>`;
}).join("");

const work = ["consoledealers", "zante", "nucleus", "omn", "drnontu", "cta", "45one", "hlophe", "lona", "dtff", "consoledealers", "zante"]
  .map((id) => `<div class="shot"><div class="bar"><i></i><i></i><i></i></div><img src="${BASE}/images/work/${id}.jpg"></div>`).join("");

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&display=block" rel="stylesheet">
<style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#040805;color:#fff;font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.mono{font-family:'Geist Mono',monospace}
.stage{position:absolute;inset:0;overflow:hidden}
.sky{position:absolute;inset:0;background:radial-gradient(60% 70% at 20% 30%,rgba(47,179,111,.28),transparent 60%),radial-gradient(50% 70% at 90% 10%,rgba(214,40,57,.3),transparent 60%),radial-gradient(40% 50% at 70% 100%,rgba(245,197,66,.18),transparent 70%),linear-gradient(180deg,#071a10,#030604)}
.bk{position:absolute;border-radius:50%;transform:translate(-50%,-50%);filter:blur(6px);animation:bk 6s ease-in-out infinite}
@keyframes bk{0%,100%{opacity:.35}50%{opacity:.9}}
.fl{position:absolute;top:-30px;border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 45%,rgba(255,255,255,0) 70%);animation:fall linear infinite,sway ease-in-out infinite alternate}
@keyframes fall{from{transform:translateY(-40px)}to{transform:translateY(1140px)}}
@keyframes sway{from{margin-left:-14px}to{margin-left:14px}}
.garland{position:absolute;left:0;top:0;z-index:5}
.gb{animation:gb 2.4s steps(2,end) infinite}
@keyframes gb{0%,100%{opacity:1}50%{opacity:.45}}
.vig{position:absolute;inset:0;background:radial-gradient(80% 80% at 50% 50%,transparent 55%,rgba(0,0,0,.6));pointer-events:none;z-index:4}
.logo{position:relative;aspect-ratio:4521/1644}
.logo img{position:absolute;inset:0;width:100%;height:100%}
.sc{position:absolute;inset:0;opacity:0;animation:fin .7s ease var(--a) both,fout .7s ease var(--b) forwards}
@keyframes fin{from{opacity:0}to{opacity:1}}
@keyframes fout{from{opacity:1}to{opacity:0}}
.up{opacity:0;animation:up .9s cubic-bezier(.22,1,.36,1) both}
@keyframes up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
.pop{opacity:0;animation:pop .8s cubic-bezier(.2,1.4,.4,1) both}
@keyframes pop{from{opacity:0;transform:scale(.7) translateY(30px)}to{opacity:1;transform:none}}
.eyebrow{display:inline-flex;gap:12px;align-items:center;font-family:'Geist Mono';font-size:22px;letter-spacing:.2em;text-transform:uppercase;color:#ffd34d;padding:12px 22px;border-radius:999px;background:rgba(245,197,66,.1);border:1px solid rgba(245,197,66,.35)}
h1,h2{font-weight:900;letter-spacing:-.035em;line-height:1}
.red{color:#ff8a96}.gold{color:#ffd34d}
/* scene 1 */
#s1{display:grid;place-items:center;align-content:center;gap:46px;text-align:center}
#s1 .logo{animation:logoin 2.2s cubic-bezier(.22,1,.36,1) .2s both}
@keyframes logoin{from{opacity:0;transform:scale(.82);filter:blur(14px) drop-shadow(0 0 0 rgba(223,255,0,0))}to{opacity:1;transform:none;filter:blur(0) drop-shadow(0 0 40px rgba(223,255,0,.35))}}
/* sleigh */
.sleigh{position:absolute;width:620px;z-index:6;opacity:0}
.sleigh svg{width:100%;height:auto;display:block;overflow:visible}
.rd-leg{transform-box:fill-box;transform-origin:50% 0}
.rd-a{animation:gal .34s ease-in-out infinite alternate}.rd-b{animation:gal .34s ease-in-out infinite alternate-reverse}
@keyframes gal{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
.sl1{top:150px;animation:fly1 4.4s linear .3s both}
@keyframes fly1{0%{opacity:1;transform:translate(-700px,40px) rotate(-4deg)}50%{transform:translate(700px,-30px) rotate(3deg)}100%{opacity:1;transform:translate(2100px,20px) rotate(-2deg)}}
.sl2{top:120px;animation:fly2 4.6s linear 25.2s both}
@keyframes fly2{0%{opacity:1;transform:translate(2100px,30px) scaleX(-1)}50%{transform:translate(700px,-20px) scaleX(-1)}100%{opacity:1;transform:translate(-700px,10px) scaleX(-1)}}
/* scene 2 */
#s2 .copy{position:absolute;left:130px;top:250px;width:1000px}
#s2 h1{font-size:98px;margin-top:34px;white-space:nowrap}
#s2 h1 span{display:block}
#s2 p{font-size:34px;line-height:1.45;color:rgba(255,255,255,.82);margin-top:36px;max-width:820px}
#s2 .frame{position:absolute;right:130px;top:140px;width:640px;height:800px;border-radius:36px;overflow:hidden;border:2px solid rgba(245,197,66,.4);box-shadow:0 50px 120px rgba(0,0,0,.7);animation:slidein 1.2s cubic-bezier(.22,1,.36,1) 4.7s both}
@keyframes slidein{from{opacity:0;transform:translateX(160px) rotate(3deg)}to{opacity:1;transform:none}}
#s2 .frame img{width:100%;height:100%;object-fit:cover;object-position:center 42%;animation:kb 6.5s linear 4.4s both}
@keyframes kb{from{transform:scale(1)}to{transform:scale(1.14)}}
/* scene 3 */
#s3{display:grid;align-content:center;justify-items:center;gap:60px}
#s3 h2{font-size:84px;text-align:center}
.perks{display:grid;grid-template-columns:repeat(3,480px);gap:40px}
.perk{border-radius:30px;padding:46px 40px 50px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);text-align:left;position:relative;overflow:hidden}
.perk.hot{background:linear-gradient(135deg,#ef3b4d,#a3172a);border-color:rgba(255,255,255,.3)}
.perk b{display:block;font-size:110px;font-weight:900;letter-spacing:-.04em;line-height:1;color:#ffd34d}
.perk.hot b{color:#fff}
.perk span{display:block;font-size:36px;font-weight:700;margin-top:18px;line-height:1.2}
.perk small{display:block;font-size:24px;color:rgba(255,255,255,.72);margin-top:12px;line-height:1.4}
.perk .gift{position:absolute;right:28px;top:28px;font-size:54px}
/* scene 4 */
#s4{display:grid;align-content:center;justify-items:center;gap:44px}
#s4 h2{font-size:80px}
.list{width:1300px;border-radius:30px;background:rgba(3,10,6,.78);border:1px solid rgba(255,255,255,.14);padding:26px 50px}
.row{display:grid;grid-template-columns:1fr 320px 340px;align-items:center;padding:24px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:40px;opacity:0;animation:up .8s cubic-bezier(.22,1,.36,1) both}
.row:last-child{border-bottom:0}
.rn{font-weight:600}
.ru{position:relative;justify-self:end;color:rgba(255,255,255,.55);font-size:34px}
.ru:after{content:"";position:absolute;left:-6px;right:-6px;top:52%;height:3px;background:#ff5a6a;transform-origin:left;transform:scaleX(0);animation:strike .5s ease var(--d) forwards}
@keyframes strike{to{transform:scaleX(1)}}
.rf{justify-self:end;font-weight:900;font-size:48px;color:#fff;opacity:0;animation:pop .7s cubic-bezier(.2,1.4,.4,1) both}
.row small{font-size:.55em;font-weight:600;opacity:.8}
.note{font-family:'Geist Mono';font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:#ffd34d}
/* scene 5 */
#s5 .head{position:absolute;left:140px;top:180px;width:760px;z-index:2}
#s5 h2{font-size:104px;margin:30px 0 26px}
#s5 p{font-size:32px;line-height:1.45;color:rgba(255,255,255,.8)}
.wall{position:absolute;left:820px;top:-80px;width:1500px;display:grid;grid-template-columns:repeat(3,460px);gap:28px;transform:perspective(2200px) rotateY(-22deg) rotateX(8deg) rotateZ(-5deg);animation:drift 5s linear 21.2s both}
@keyframes drift{from{translate:0 60px}to{translate:-120px -140px}}
.shot{border-radius:18px;overflow:hidden;background:#111;border:1px solid rgba(255,255,255,.16);box-shadow:0 30px 70px rgba(0,0,0,.6)}
.shot .bar{height:30px;background:#1a1a1a;display:flex;align-items:center;gap:8px;padding:0 14px}.shot .bar i{width:10px;height:10px;border-radius:50%;background:#444}
.shot img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
#s5 .fade{position:absolute;inset:0;background:linear-gradient(90deg,#040805 0%,#040805 40%,rgba(4,8,5,.4) 60%,rgba(4,8,5,0) 80%);z-index:1}
/* scene 6 */
#s6{display:grid;align-content:center;justify-items:center;text-align:center;gap:34px}
#s6 h2{font-size:120px}
#s6 .url{font-size:76px;font-weight:900;letter-spacing:-.02em}
.chips{display:flex;gap:22px}
.chip{font-size:34px;font-weight:700;padding:20px 34px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.06)}
.chip.wa{background:#25d366;color:#04210f;border-color:#25d366}
.santa{position:absolute;right:120px;bottom:40px;width:250px;opacity:0;animation:up 1s cubic-bezier(.22,1,.36,1) 26.2s both}
.santa svg{width:100%;height:auto;overflow:visible}
.santa .sc-chute{display:none}
.sc-arm-r{transform-origin:69px 51px;animation:wave .42s ease-in-out infinite alternate}
@keyframes wave{from{transform:rotate(-104deg)}to{transform:rotate(-146deg)}}
.sc-eyes{transform-origin:50px 29.5px;animation:blink 3.2s infinite}
@keyframes blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
</style></head><body><div class="stage">
<div class="sky"></div>${bokeh}
<div class="vig"></div>${garland}

<section class="sc" id="s1" style="--a:0s;--b:4.4s">
  ${logo(1100)}
  <div class="eyebrow up" style="animation-delay:1.5s">🎄 Season's greetings from Nuuhaven</div>
</section>

<section class="sc" id="s2" style="--a:4.4s;--b:10s">
  <div class="copy">
    <div class="eyebrow up" style="animation-delay:4.7s">Festive Season Special</div>
    <h1><span class="up" style="animation-delay:5s">Starting a business</span><span class="up" style="animation-delay:5.35s">in 2027?</span><span class="up red" style="animation-delay:6.1s">The gifts are on us.</span></h1>
    <p class="up" style="animation-delay:7s">The ${CAMPAIGN.name} campaign, for businesses opening their doors in the new year.</p>
  </div>
  <div class="frame"><img src="${BASE}/images/festive/tree-3d.jpg"></div>
</section>

<section class="sc" id="s3" style="--a:10s;--b:15.8s">
  <h2 class="up" style="animation-delay:10.3s">Three gifts for <span class="gold">new business owners</span></h2>
  <div class="perks">
    <div class="perk hot pop" style="animation-delay:10.9s"><div class="gift">🎁</div><b>10%</b><span>off every product</span><small>Websites, brand identity, profiles, marketing and retainers.</small></div>
    <div class="perk pop" style="animation-delay:11.6s"><div class="gift">🌐</div><b>FREE</b><span>website hosting</span><small>Fast, secure hosting on us for your first 12 months.</small></div>
    <div class="perk pop" style="animation-delay:12.3s"><div class="gift">🔗</div><b>FREE</b><span>domain name</span><small>Your business name online, paid for 12 months.</small></div>
  </div>
</section>

<section class="sc" id="s4" style="--a:15.8s;--b:21.4s">
  <div class="note up" style="animation-delay:15.9s">Festive prices · 10% off</div>
  <h2 class="up" style="animation-delay:16s">Every product, <span class="red">10% off.</span></h2>
  <div class="list">${rows}</div>
</section>

<section class="sc" id="s5" style="--a:21.4s;--b:25.6s">
  <div class="wall">${work}</div>
  <div class="fade"></div>
  <div class="head">
    <div class="eyebrow up" style="animation-delay:21.6s">Our work</div>
    <h2 class="up" style="animation-delay:21.8s">10 live projects. <span class="gold">Built by Nuuhaven.</span></h2>
    <p class="up" style="animation-delay:22.3s">A gaming marketplace, an online hair store, a medical practice, a software trust standard and more.</p>
  </div>
</section>

<section class="sc" id="s6" style="--a:25.6s;--b:31s">
  ${logo(620)}
  <div class="eyebrow up" style="animation-delay:25.9s">Offer ends ${CAMPAIGN.endsLabel}</div>
  <h2 class="up" style="animation-delay:26.1s">Claim your <span class="red">festive offer.</span></h2>
  <div class="url up" style="animation-delay:26.5s">nuuhaven.com/offer</div>
  <div class="chips up" style="animation-delay:26.9s"><span class="chip wa">WhatsApp 067 717 9269</span><span class="chip">tshepang@nuuhaven.com</span></div>
</section>

<div class="sleigh sl1">${sleighSvg(true)}</div>
<div class="sleigh sl2">${sleighSvg(false)}</div>
<div class="santa">${SANTA_SVG}</div>
<div class="flakes">${flakes}</div>
</div>
<script>
window.seek = (t) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = t * 1000; } };
window.ready = async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 0 : new Promise((r) => { i.onload = i.onerror = r; }))); return [...document.images].filter((i) => !i.naturalWidth).length; };
</script>
</body></html>`;

fs.mkdirSync(path.join(OUT, "__video"), { recursive: true });
fs.writeFileSync(path.join(OUT, "__video", "index.html"), html);
for (const f of ["encode.html", "mux.js"]) fs.copyFileSync(path.join(HERE, f), path.join(OUT, "__video", f));
const FRAMES_DIR = path.join(OUT, "__frames");
fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
fs.mkdirSync(FRAMES_DIR, { recursive: true });

// ── drive Chrome ────────────────────────────────────────────────────────────
const port = 9500 + Math.floor(Math.random() * 300);
const prof = fs.mkdtempSync("/private/tmp/claude-501/-Users-t/2e52eaca-3af1-4bf7-8b06-ede5e730a22d/scratchpad/vid-prof-");
const chrome = spawn(CHROME, ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0; const pend = new Map();
let opened;
for (let i = 0; i < 60 && !ws; i++) {
  try {
    const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const pg = l.find((x) => x.type === "page");
    if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); opened = new Promise((r) => ws.addEventListener("open", r)); break; }
  } catch {}
  await sleep(200);
}
await opened;
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result?.result?.value; };

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: SCALE, mobile: false });
await send("Page.navigate", { url: `${BASE}/__video/` });
await sleep(2500);
console.log("broken images:", await ev("window.ready()"));
const previewAt = args.includes("--preview") ? args[args.indexOf("--preview") + 1].split(",").map(Number) : null;
if (previewAt) {
  for (const t of previewAt) {
    await ev(`seek(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 80 });
    fs.writeFileSync(path.join(path.dirname(target), `preview-${t}.jpg`), Buffer.from(shot.result.data, "base64"));
  }
  console.log("previews written next to", target);
  ws.close(); chrome.kill(); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {} process.exit(0);
}
const t0 = Date.now();
for (let i = 0; i < FRAMES; i++) {
  await ev(`seek(${(i / FPS).toFixed(5)}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 94, captureBeyondViewport: false });
  fs.writeFileSync(path.join(FRAMES_DIR, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(shot.result.data, "base64"));
  if (i % 60 === 0) console.log(`frame ${i}/${FRAMES}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
console.log("captured", FRAMES, "frames in", ((Date.now() - t0) / 1000).toFixed(0), "s");

await send("Emulation.clearDeviceMetricsOverride");
await send("Page.navigate", { url: `${BASE}/__video/encode.html` });
await sleep(1500);
const vw = W * SCALE, vh = H * SCALE;
const t1 = Date.now();
const res = await ev(`encodeFrames(${FRAMES}, ${FPS}, ${vw}, ${vh}, "${BASE}/__frames", ${vw >= 3840 ? 32_000_000 : 14_000_000})`);
console.log("encoded [bytes, frames, keyframes]", res, "in", ((Date.now() - t1) / 1000).toFixed(0), "s");
const out = fs.openSync(target, "w");
const CH = 3 * 1024 * 1024;
for (let o = 0; o < res[0]; o += CH) fs.writeSync(out, Buffer.from(await ev(`readChunk(${o}, ${CH})`), "base64"));
fs.closeSync(out);
console.log("wrote", target, (fs.statSync(target).size / 1e6).toFixed(1), "MB");
ws.close();
chrome.kill();
try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
process.exit(0);
