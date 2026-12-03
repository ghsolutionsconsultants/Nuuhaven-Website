// Captures each client homepage fully loaded, for the portfolio and the video:
// desktop 1440x900 @2x (<id>-desktop.jpg) and phone 390x844 @3x (<id>-phone.jpg).
// Skips entry screens (Console Dealers "Skip to the website") and closes pop-ups
// (Outdoor Movie Nights "Not right now") so the real homepage shows.
//
//   node scripts/video/capture-sites.mjs OUT_DIR [id ...]
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const OUT = path.resolve(process.argv[2] || "site-shots");
const only = process.argv.slice(3);
const SITES = {
  consoledealers: "https://ghsolutionsconsultants.github.io/consoledealers/",
  zante: "https://zantebeauty.co.za/",
  nucleus: "https://nucleus-systems.com/",
  omn: "https://outdoormovienights.co.za/",
  hlophe: "https://hlophemedia.co.za/",
  lona: "https://lonapremiumshuttles.com/",
  "45one": "https://45one.co.za/",
  drnontu: "https://drnontu.co.za/",
  cta: "https://codetrustassurance.com/",
  dtff: "https://digitaltrustfuturesfoundation.org/",
};
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9800 + Math.floor(Math.random() * 100);
const prof = fs.mkdtempSync(path.join(OUT, "prof-"));
const proc = spawn(CH, ["--headless=new", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars", "--autoplay-policy=no-user-gesture-required", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "--window-size=1440,900", "about:blank"], { stdio: "ignore" });
let ws, opened, id = 0; const pend = new Map();
for (let i = 0; i < 50 && !ws; i++) {
  try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); const pg = l.find((x) => x.type === "page"); if (pg) { ws = new WebSocket(pg.webSocketDebuggerUrl); opened = new Promise((r) => ws.addEventListener("open", r)); break; } } catch {}
  await sleep(200);
}
await opened;
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send("Page.enable");
for (const [name, url] of Object.entries(SITES)) {
  if (only.length && !only.includes(name)) continue;
  for (const [kind, w, h, dpr, mobile] of [["desktop", 1440, 900, 2, false], ["phone", 390, 844, 3, true]]) {
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: dpr, mobile });
    await send("Emulation.setUserAgentOverride", { userAgent: mobile ? "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" });
    await send("Page.navigate", { url });
    await sleep(9000);
    await ev(`(async()=>{
      const btns=[...document.querySelectorAll('button,a,[role=button]')];
      const skip=btns.find(b=>/skip to the website/i.test(b.innerText||''));
      if(skip){skip.click();await new Promise(r=>setTimeout(r,2500));}
      const all=[...document.querySelectorAll('button,[role=button],a')];
      const close=all.find(b=>/^(not right now|no thanks|maybe later)$/i.test((b.innerText||'').trim()))||all.find(b=>/^(close|dismiss|×|✕|x)$/i.test((b.getAttribute('aria-label')||b.innerText||'').trim())||/close/i.test(b.getAttribute('aria-label')||''));
      if(close)close.click();
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      await new Promise(r=>setTimeout(r,1500));return 1})()`);
    await ev(`(async()=>{const H=document.documentElement.scrollHeight;for(let y=0;y<Math.min(H,6000);y+=400){scrollTo(0,y);await new Promise(r=>setTimeout(r,150))}scrollTo(0,0);await Promise.all([...document.images].filter(i=>!i.complete).map(i=>new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,4000)})));return 1})()`);
    await sleep(3500);
    const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 92 });
    fs.writeFileSync(path.join(OUT, `${name}-${kind}.jpg`), Buffer.from(shot.result.data, "base64"));
    console.log("ok", name, kind);
  }
}
ws.close(); proc.kill();
try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch {}
process.exit(0);
