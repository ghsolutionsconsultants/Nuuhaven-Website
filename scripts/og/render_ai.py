#!/usr/bin/env python3
"""Link-preview images (1200x630) for the AI pages: public/og/home-ai.jpg,
public/og/ai.jpg and public/og/agents/<slug>.jpg, rendered with headless Chrome.

    python3 scripts/og/render_ai.py

Agent names, steps and prices are read from lib/agents.ts, so the images never
disagree with the site.
"""
import html
import json
import os
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUB = os.path.join(ROOT, "public")
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

js = ("import(process.argv[1]).then((m) => console.log(JSON.stringify({ agents: m.AGENTS, from: m.AGENTS_FROM, months: m.ANNUAL_MONTHS })))")
DATA = json.loads(subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "-e", js, os.path.join(ROOT, "lib/agents.ts")],
                                 capture_output=True, text=True, check=True).stdout)
AGENTS = DATA["agents"]
e = html.escape


def r(n):
    return "R" + f"{int(round(n)):,}"


def img(rel):
    return "file://" + os.path.join(PUB, rel)


CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:#050505;color:#fff;font-family:'Geist',system-ui,sans-serif;-webkit-font-smoothing:antialiased;position:relative}
.mono{font-family:'Geist Mono',ui-monospace,monospace}
.glow{position:absolute;inset:0;background:radial-gradient(55% 75% at 88% 25%,rgba(209,255,60,.16),transparent 62%),radial-gradient(40% 50% at 70% 95%,rgba(150,220,255,.10),transparent 70%)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:48px 48px;mask-image:radial-gradient(70% 90% at 80% 40%,#000,transparent)}
.l{position:absolute;left:68px;top:64px;bottom:60px;width:560px;display:flex;flex-direction:column}
.logo{height:40px;width:auto;align-self:flex-start}
.eb{margin-top:auto;font-size:15px;letter-spacing:.22em;text-transform:uppercase;color:#d1ff3c;display:flex;gap:10px;align-items:center}
.eb i{width:8px;height:8px;border-radius:50%;background:#d1ff3c;box-shadow:0 0 12px #d1ff3c}
h1{margin-top:16px;font-size:60px;line-height:1.02;letter-spacing:-.035em;font-weight:800}
h1 span{color:#d1ff3c}
.sub{margin-top:18px;font-size:22px;line-height:1.45;color:rgba(255,255,255,.72)}
.chips{margin-top:26px;display:flex;gap:12px}
.chip{font-size:18px;padding:12px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.16);color:rgba(255,255,255,.85)}
.chip.a{background:#d1ff3c;color:#050505;border:0;font-weight:700}
.card{position:absolute;right:56px;top:70px;width:470px;border-radius:26px;padding:24px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 0 0 1px rgba(255,255,255,.12),0 40px 90px rgba(0,0,0,.6)}
.head{display:flex;gap:14px;align-items:center;margin-bottom:16px}
.orb{width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#d1ff3c 40%,rgba(209,255,60,.2) 75%);box-shadow:0 0 26px rgba(209,255,60,.5)}
.head b{display:block;font-size:22px}
.head span{font-size:15px;color:rgba(255,255,255,.6)}
.live{margin-left:auto;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#ff6b6b;display:flex;gap:6px;align-items:center}
.live i{width:8px;height:8px;border-radius:50%;background:#ff4d4d;box-shadow:0 0 10px #ff4d4d}
.trig{font-size:15px;padding:11px 14px;border-radius:12px;background:rgba(168,230,255,.08);box-shadow:inset 0 0 0 1px rgba(168,230,255,.22);margin-bottom:14px}
.trig small{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:#a8e6ff;margin-bottom:3px}
.st{display:grid;grid-template-columns:20px 92px 1fr;gap:10px;align-items:start;font-size:15px;line-height:1.35;margin-top:10px;color:rgba(255,255,255,.88)}
.dot{width:18px;height:18px;border-radius:50%;background:#d1ff3c;position:relative;margin-top:1px}
.dot:after{content:"";position:absolute;left:6px;top:3px;width:5px;height:9px;border:solid #050505;border-width:0 2px 2px 0;transform:rotate(45deg)}
.tool{font-size:11px;letter-spacing:.1em;text-transform:uppercase;text-align:center;padding:4px 6px;border-radius:6px;background:rgba(255,255,255,.08);color:rgba(255,255,255,.75)}
.done{margin-top:16px;display:flex;justify-content:space-between;align-items:center;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.5)}
.done em{font-style:normal;color:#050505;background:#d1ff3c;padding:5px 10px;border-radius:999px;font-weight:700;letter-spacing:.1em}
.list{position:absolute;right:56px;top:50px;width:480px;display:grid;gap:10px}
.row{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:18px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 0 0 1px rgba(255,255,255,.1)}
.row b{font-size:19px}
.row>div{min-width:0}
.row span{display:block;font-size:13.5px;color:rgba(255,255,255,.6);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .p{margin-left:auto;font-size:15px;font-weight:700;color:#d1ff3c;white-space:nowrap}
.row .o{width:34px;height:34px;flex-shrink:0}
"""
FONTS = '<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&display=block" rel="stylesheet">'


def page(body):
    return f"<!doctype html><html><head><meta charset='utf-8'>{FONTS}<style>{CSS}</style></head><body><div class='glow'></div><div class='grid'></div>{body}</body></html>"


def left(eyebrow, h1, sub, chips):
    ch = "".join(f"<span class='chip{' a' if i == 0 else ''} mono'>{e(c)}</span>" for i, c in enumerate(chips))
    return (f"<div class='l'><img class='logo' src='{img('images/brand/logo-transparent.png')}'>"
            f"<div class='eb mono'><i></i>{e(eyebrow)}</div><h1>{h1}</h1><p class='sub'>{e(sub)}</p><div class='chips'>{ch}</div></div>")


def agent_card(a):
    steps = "".join(f"<div class='st'><span class='dot'></span><span class='tool mono'>{e(s['tool'])}</span><span>{e(s['text'])}</span></div>" for s in a["steps"])
    return (f"<div class='card'><div class='head'><span class='orb'></span><div><b>{e(a['name'])}</b><span>{e(a['short'])} · AI agent</span></div>"
            f"<span class='live mono'><i></i>Live</span></div>"
            f"<div class='trig'><small class='mono'>Trigger</small>{e(a['trigger'])}</div>{steps}"
            f"<div class='done mono'><span>All steps complete</span><em>Done</em></div></div>")


def agent_list():
    rows = "".join(f"<div class='row'><span class='orb o'></span><div><b>{e(a['name'])}</b><span>{e(a['tagline'])}</span></div><span class='p mono'>{r(a['monthly'])}/mo</span></div>" for a in AGENTS)
    return f"<div class='list'>{rows}</div>"


def shoot(html_doc, out):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, dir=os.path.dirname(__file__)) as f:
        f.write(html_doc)
        path = f.name
    png = out[:-4] + ".png"
    try:
        prof = os.path.join(tempfile.gettempdir(), "nuu-og-chrome")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}", "--allow-file-access-from-files",
                        "--window-size=1200,630", "--force-device-scale-factor=1", "--virtual-time-budget=6000", f"--screenshot={png}", "file://" + path],
                       check=True, capture_output=True)
        Image.open(png).convert("RGB").save(out, quality=86, optimize=True, progressive=True)
        os.remove(png)
        print("wrote", os.path.relpath(out, ROOT))
    finally:
        os.remove(path)


if __name__ == "__main__":
    frm = r(DATA["from"])
    shoot(page(left("AI agents · websites · brands", "Your next hire <span>is an AI agent.</span>",
                    "AI agents that run your LinkedIn and social media, answer customers and chase every lead, plus the websites they run on.",
                    [f"AI agents from {frm}/mo", "nuuhaven.com"]) + agent_list()), os.path.join(PUB, "og", "home-ai.jpg"))
    shoot(page(left("AI agents for South African business", "AI agents that work <span>around the clock.</span>",
                    "LinkedIn, social media, marketing, sales, customer service and admin agents. Watch them work.",
                    [f"From {frm}/month", "2 months free on annual"]) + agent_list()), os.path.join(PUB, "og", "ai.jpg"))
    for a in AGENTS:
        shoot(page(left(f"AI agent · {a['name']}", e(a["tagline"]), a["summary"].split(". ")[0] + ".",
                        [f"From {r(a['monthly'])}/month", "nuuhaven.com"]) + agent_card(a)), os.path.join(PUB, "og", "agents", f"{a['slug']}.jpg"))
