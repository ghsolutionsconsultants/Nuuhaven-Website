#!/usr/bin/env python3
"""Renders the link-preview images (public/og/*.jpg, 1200x630) and the
campaign infographic (public/images/campaign/*.png) with headless Chrome.

    python3 scripts/og/render.py            # everything
    python3 scripts/og/render.py work offer # just these

Needs Google Chrome, Node and Pillow (for the festive art in components/festive/art.ts).
Prices are read from lib/pricing.ts so the images never disagree with the site.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
PUB = os.path.join(ROOT, "public")
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")


def load_art():
    js = (
        "Promise.all([import(process.argv[1]), import(process.argv[2]), import(process.argv[3])]).then(([a, p, c]) => console.log(JSON.stringify({"
        "tree: a.treeSvg({id: 'og'}), tree2: a.treeSvg({id: 'og2'}), santa: a.SANTA_SVG, sleigh: a.sleighSvg(true), gift: a.GIFT_SVG, logo: a.logoDressingSvg(),"
        "products: p.PRODUCTS, campaign: c.CAMPAIGN }))) "
    )
    out = subprocess.run(
        ["node", "--experimental-strip-types", "--no-warnings", "-e", js,
         os.path.join(ROOT, "components/festive/art.ts"), os.path.join(ROOT, "lib/pricing.ts"), os.path.join(ROOT, "lib/campaign.ts")],
        capture_output=True, text=True, check=True,
    ).stdout
    return json.loads(out)


ART = load_art()
P = {p["id"]: p for p in ART["products"]}
C = ART["campaign"]


def r(n):
    return "R" + f"{int(round(n)):,}"


def fest(n):
    return r(n * (1 - C["discount"]))


def img(rel):
    return "file://" + os.path.join(PUB, rel)


FONTS = '<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700;800;900&family=Geist+Mono:wght@400;500;700&display=block" rel="stylesheet">'

BASE_CSS = """
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{background:#050505;color:#fff;font-family:'Geist',system-ui,sans-serif;position:relative;-webkit-font-smoothing:antialiased}
.mono{font-family:'Geist Mono',ui-monospace,monospace}
.bg{position:absolute;inset:0;background:radial-gradient(55% 80% at 88% 45%,rgba(223,255,0,.11),transparent 62%),radial-gradient(40% 60% at -5% 110%,rgba(223,255,0,.07),transparent 70%),#050505}
.gridlines{position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.035) 1px,transparent 1px);background-size:60px 60px;mask-image:radial-gradient(80% 80% at 70% 50%,#000,transparent)}
.arc{position:absolute;right:-180px;top:-120px;width:820px;height:820px;border-radius:50%;border:2px solid rgba(223,255,0,.5);box-shadow:0 0 70px rgba(223,255,0,.22),inset 0 0 70px rgba(223,255,0,.1)}
.left{position:absolute;left:68px;top:58px;bottom:58px;width:560px;display:flex;flex-direction:column;z-index:2}
.logo{height:42px;width:auto;align-self:flex-start}
.eyebrow{font-family:'Geist Mono';font-size:15px;letter-spacing:.2em;text-transform:uppercase;color:#dfff00;margin-top:auto;display:flex;align-items:center;gap:10px}
.eyebrow:before{content:"";width:8px;height:8px;border-radius:50%;background:#dfff00;box-shadow:0 0 12px #dfff00}
h1{font-size:60px;line-height:1.02;letter-spacing:-.035em;font-weight:800;margin:18px 0 18px}
h1 em{font-style:normal;color:#dfff00}
.sub{font-size:22px;line-height:1.42;color:#c8c8c8;max-width:540px}
.foot{display:flex;gap:10px;margin-top:28px;align-items:center;flex-wrap:wrap}
.chip{font-family:'Geist Mono';font-size:14px;letter-spacing:.04em;padding:10px 16px;border-radius:999px;border:1px solid rgba(255,255,255,.2);color:#fff;background:rgba(255,255,255,.05);white-space:nowrap}
.chip.lime{background:#dfff00;color:#000;border-color:#dfff00;font-weight:700}
.right{position:absolute;right:0;top:0;bottom:0;width:600px;z-index:1}
.shot{border-radius:12px;overflow:hidden;background:#111;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.6)}
.shot .bar{height:18px;background:#1a1a1a;display:flex;align-items:center;gap:5px;padding:0 9px}
.shot .bar i{width:6px;height:6px;border-radius:50%;background:#444;display:block}
.shot img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top}
.card{border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(8px)}
"""


def page(body: str, extra_css: str = "", w=1200, h=630) -> str:
    css = BASE_CSS.replace("width:1200px;height:630px", f"width:{w}px;height:{h}px") + extra_css
    return f"<!doctype html><html><head><meta charset='utf-8'>{FONTS}<style>{css}</style></head><body>{body}</body></html>"


def left(eyebrow, h1, sub, chips):
    chip_html = "".join(f'<span class="chip{" lime" if i == 0 else ""}">{c}</span>' for i, c in enumerate(chips))
    return f"""<div class="left">
  <img class="logo" src="{img('images/brand/logo-transparent.png')}">
  <div class="eyebrow">{eyebrow}</div>
  <h1>{h1}</h1>
  <div class="sub">{sub}</div>
  <div class="foot">{chip_html}</div>
</div>"""


def shots_fan(ids, css_extra=""):
    pos = [(70, 70, -6), (150, 210, 3), (40, 340, -2)]
    html = ""
    for (x, y, rot), i in zip(pos, ids):
        html += f'<div class="shot" style="position:absolute;left:{x}px;top:{y}px;width:400px;transform:rotate({rot}deg)"><div class="bar"><i></i><i></i><i></i></div><img src="{img("images/work/" + i + ".jpg")}"></div>'
    return f'<div class="right">{html}</div>'


WORK_IDS = ["consoledealers", "zante", "nucleus", "omn", "drnontu", "cta", "45one", "hlophe", "lona", "dtff"]

PAGES = {}

PAGES["home"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Brand · Websites · Strategy", "Your digital haven <em>for business.</em>",
           "Brand identities, websites, company profiles and marketing that make South African businesses look established.",
           [f"Websites from {r(P['essential']['min'])}", "nuuhaven.com"])
    + shots_fan(["consoledealers", "nucleus", "zante"])
)

wall = "".join(
    f'<div class="shot"><div class="bar"><i></i><i></i><i></i></div><img src="{img("images/work/" + i + ".jpg")}"></div>'
    for i in WORK_IDS[:9]
)
PAGES["work"] = page(
    '<div class="bg"></div><div class="gridlines"></div>'
    + '<div class="right" style="width:690px;right:-120px"><div class="wall">' + wall + "</div></div>"
    + '<div class="fade"></div>'
    + left("Portfolio · Command Centre", "10 live projects. <em>Built by Nuuhaven.</em>",
           "A gaming marketplace, an online hair store, a medical practice, a software trust standard and more. Every one of them live.",
           [f"Websites from {r(P['essential']['min'])}", "nuuhaven.com/work"]),
    """.wall{position:absolute;top:-40px;left:40px;width:760px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;transform:perspective(1600px) rotateY(-24deg) rotateX(10deg) rotateZ(-6deg);transform-origin:left center}
    .wall .shot{box-shadow:0 18px 40px rgba(0,0,0,.55)}
    .fade{position:absolute;inset:0;z-index:1;background:linear-gradient(90deg,#050505 0%,#050505 44%,rgba(5,5,5,.55) 60%,rgba(5,5,5,0) 78%)}""",
)

PAGES["about"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("About · Founder-led", "Strategy first. <em>Then the beautiful part.</em>",
           "Big 4 advisory background meets creative execution. Meet the founder who builds brands and websites that make businesses look established.",
           ["Johannesburg, South Africa", "nuuhaven.com/about"])
    + f"""<div class="right"><div class="portrait"><img src="{img('images/founder.jpg')}"></div>
    <div class="card quote"><div class="mono" style="font-size:12px;letter-spacing:.18em;color:#dfff00;text-transform:uppercase;margin-bottom:8px">Founder</div><div style="font-size:24px;font-weight:700">Tshepang Ramatsoma</div><div style="color:#bbb;font-size:15px;margin-top:4px">Strategy-led brand &amp; digital partner</div></div></div>""",
    """.portrait{position:absolute;right:110px;top:90px;width:360px;height:360px;border-radius:50%;overflow:hidden;border:3px solid #dfff00;box-shadow:0 0 0 10px rgba(223,255,0,.08),0 30px 80px rgba(0,0,0,.6)}
    .portrait img{width:100%;height:100%;object-fit:cover;object-position:center 20%}
    .quote{position:absolute;right:250px;bottom:70px;padding:18px 22px;background:rgba(10,10,10,.85)}""",
)

def tile(icon, t, d):
    return f'<div class="card tile"><div class="ti">{icon}</div><div class="tt">{t}</div><div class="td">{d}</div></div>'

PAGES["tools"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Free tools · No signup", "4 free tools to check your <em>business presence.</em>",
           "Score your brand, audit your first impression, find the right package and price your project. Results in minutes.",
           ["100% free", "nuuhaven.com/tools"])
    + '<div class="right"><div class="tiles">'
    + tile("◎", "Presence score", "10 questions, score out of 100")
    + tile("◐", "First impressions", "What clients see first")
    + tile("◈", "Solution finder", "8 questions, your package")
    + tile("◳", "Cost estimator", f"Websites from {r(P['essential']['min'])}")
    + "</div></div>",
    """.tiles{position:absolute;right:70px;top:110px;width:460px;display:grid;grid-template-columns:1fr 1fr;gap:16px}
    .tile{padding:24px 22px;min-height:180px;background:rgba(14,14,14,.85)}
    .ti{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(223,255,0,.12);color:#dfff00;font-size:22px;margin-bottom:18px}
    .tt{font-size:21px;font-weight:700;margin-bottom:6px}.td{font-size:14.5px;color:#aaa;line-height:1.4}""",
)

def est_row(label, pid):  # noqa: E302
    p = P[pid]
    txt = r(p["min"]) if p["min"] == p["max"] else f'{r(p["min"])} – {r(p["max"])}'
    return f'<div class="er"><span><i>✓</i>{label}</span><b>{txt}</b></div>'

lo = P["multi"]["min"] + P["brand-basic"]["min"] + P["profile-std"]["min"]
hi = P["multi"]["max"] + P["brand-basic"]["max"] + P["profile-std"]["max"]
PAGES["estimator"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Project cost estimator", "What will your website cost? <em>Find out in 60 seconds.</em>",
           "Pick what you need and watch your investment range update live. Fixed prices, no hourly billing.",
           [f"Websites from {r(P['essential']['min'])}", "nuuhaven.com/tools/estimator"])
    + '<div class="right"><div class="card est"><div class="mono eh">Your scope</div>'
    + est_row("Professional Website", "multi") + est_row("Brand Identity Pack", "brand-basic") + est_row("Company Profile", "profile-std")
    + f'<div class="tot"><div class="mono" style="font-size:12px;letter-spacing:.16em;color:#999;text-transform:uppercase">Investment range</div><div class="big">{r(lo)}</div><div style="color:#aaa;font-size:16px">to {r(hi)}</div></div></div></div>',
    """.est{position:absolute;right:70px;top:100px;width:470px;padding:26px;background:rgba(14,14,14,.9)}
    .eh{font-size:12px;letter-spacing:.18em;color:#dfff00;text-transform:uppercase;margin-bottom:14px}
    .er{display:flex;justify-content:space-between;align-items:center;padding:13px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:17px}
    .er i{font-style:normal;color:#dfff00;margin-right:10px}.er b{font-family:'Geist Mono';font-size:15px;color:#dfff00}
    .tot{margin-top:18px;padding:18px;border-radius:12px;background:rgba(223,255,0,.07);border:1px solid rgba(223,255,0,.25)}
    .big{font-family:'Geist Mono';font-size:44px;font-weight:800;color:#dfff00;line-height:1.1;margin-top:6px}""",
)

PAGES["solution-finder"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Solution finder", "8 questions. <em>The package you actually need.</em>",
           "Tell us where your business is. Get a tailored recommendation with indicative pricing: Foundation, Growth or Transformation.",
           ["Free · 3 minutes", "nuuhaven.com/tools/solution-finder"])
    + """<div class="right"><div class="card q"><div class="mono qh">Question 3 of 8</div><div class="qt">What's holding your business back right now?</div>
    <div class="opt on"><span>◉</span>We don't look as established as we are</div><div class="opt"><span>○</span>No website, or an outdated one</div><div class="opt"><span>○</span>Proposals and documents look DIY</div>
    <div class="prog"><i></i></div></div></div>""",
    """.q{position:absolute;right:70px;top:110px;width:480px;padding:28px;background:rgba(14,14,14,.9)}
    .qh{font-size:12px;letter-spacing:.18em;color:#dfff00;text-transform:uppercase}.qt{font-size:24px;font-weight:700;line-height:1.25;margin:12px 0 18px}
    .opt{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:12px;border:1px solid rgba(255,255,255,.12);margin-bottom:10px;font-size:16px;color:#ccc}
    .opt span{color:#777}.opt.on{border-color:#dfff00;background:rgba(223,255,0,.08);color:#fff}.opt.on span{color:#dfff00}
    .prog{height:6px;border-radius:6px;background:rgba(255,255,255,.08);margin-top:18px;overflow:hidden}.prog i{display:block;width:37%;height:100%;background:#dfff00}""",
)

PAGES["assessment"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Business presence assessment", "How does your business <em>score out of 100?</em>",
           "10 questions across brand, digital, documentation, marketing and strategy. Instant score, and a ranked list of what to fix first.",
           ["Free · instant results", "nuuhaven.com/tools/assessment"])
    + """<div class="right"><div class="gauge"><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="82" stroke="rgba(255,255,255,.08)" stroke-width="16" fill="none"/>
    <circle cx="100" cy="100" r="82" stroke="#dfff00" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="371 515" transform="rotate(-90 100 100)"/></svg>
    <div class="gv"><b>72</b><span class="mono">/ 100 · Developing</span></div></div>
    <div class="bars">""" + "".join(f'<div class="b"><span>{n}</span><i style="--w:{w}%"></i></div>' for n, w in [("Brand", 84), ("Digital", 61), ("Documents", 70), ("Marketing", 58), ("Strategy", 88)]) + "</div></div>",
    """.gauge{position:absolute;right:250px;top:95px;width:290px;height:290px}.gauge svg{width:100%;height:100%}
    .gv{position:absolute;inset:0;display:grid;place-content:center;text-align:center}.gv b{font-size:92px;font-weight:900;line-height:1}.gv span{font-size:13px;color:#aaa;letter-spacing:.1em}
    .bars{position:absolute;right:70px;bottom:80px;width:250px;display:grid;gap:10px}
    .b span{font-size:13px;color:#bbb;display:block;margin-bottom:4px}.b i{display:block;height:8px;border-radius:8px;background:linear-gradient(90deg,#dfff00 var(--w),rgba(255,255,255,.08) var(--w))}""",
)

PAGES["impressions-audit"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("First impressions audit", "What do clients see <em>before they call you?</em>",
           "See how your business comes across on first contact, and exactly what it's costing you.",
           ["Free · 3 minutes", "nuuhaven.com/tools/impressions-audit"])
    + """<div class="right"><div class="card ia"><div class="mono qh">First contact checklist</div>"""
    + "".join(f'<div class="ck {c}"><span>{m}</span>{t}</div>' for c, m, t in [("ok", "✓", "Professional logo"), ("bad", "✕", "Website looks dated on a phone"), ("ok", "✓", "Branded email signature"), ("bad", "✕", "No company profile to send"), ("warn", "!", "Social profiles don't match")])
    + '<div class="cost"><span class="mono">Estimated impact</span><b>3 in 5 prospects lost at first glance</b></div></div></div>',
    """.ia{position:absolute;right:70px;top:100px;width:470px;padding:26px;background:rgba(14,14,14,.9)}
    .qh{font-size:12px;letter-spacing:.18em;color:#dfff00;text-transform:uppercase;margin-bottom:12px}
    .ck{display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:17px}
    .ck span{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800}
    .ok span{background:rgba(74,222,128,.15);color:#4ade80}.bad span{background:rgba(255,77,94,.15);color:#ff6b78}.warn span{background:rgba(255,200,0,.15);color:#ffc800}
    .cost{margin-top:16px;padding:14px 16px;border-radius:12px;background:rgba(255,77,94,.08);border:1px solid rgba(255,77,94,.3)}.cost span{font-size:11px;letter-spacing:.16em;color:#ff8a96;text-transform:uppercase;display:block;margin-bottom:4px}.cost b{font-size:18px}""",
)

PAGES["contact"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Start a project", "Let's build something <em>that lasts.</em>",
           "Tell us what you need. A personal reply within 24 hours, a fixed price and no sales pressure.",
           [f"Websites from {r(P['essential']['min'])}", "nuuhaven.com/contact"])
    + """<div class="right"><div class="steps">"""
    + "".join(f'<div class="card st"><b class="mono">0{i+1}</b><div><div class="stt">{t}</div><div class="std">{d}</div></div></div>' for i, (t, d) in enumerate([("Send your enquiry", "Two minutes, as much detail as you like"), ("Personal review", "Read by the founder within 24 hours"), ("Discovery call", "30 minutes to define the exact scope"), ("Fixed-price proposal", "Clear deliverables, timeline and price")]))
    + "</div></div>",
    """.steps{position:absolute;right:70px;top:95px;width:470px;display:grid;gap:12px}
    .st{display:flex;gap:18px;align-items:center;padding:18px 20px;background:rgba(14,14,14,.9)}
    .st b{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(223,255,0,.1);border:1px solid rgba(223,255,0,.35);color:#dfff00;font-size:14px;flex-shrink:0}
    .stt{font-size:19px;font-weight:700}.std{font-size:14px;color:#aaa;margin-top:2px}""",
)

PAGES["freelancer"] = page(
    '<div class="bg"></div><div class="gridlines"></div><div class="arc"></div>'
    + left("Freelancer network", "Do premium work? <em>Join the network.</em>",
           "Designers, developers, writers and marketers: project-based work with a growing South African agency.",
           ["Project by project", "nuuhaven.com/freelancer"])
    + """<div class="right"><svg class="net" viewBox="0 0 520 470">"""
    + "".join(f'<line x1="260" y1="235" x2="{x}" y2="{y}" stroke="rgba(223,255,0,.35)" stroke-width="1.5"/>' for x, y in [(90, 90), (430, 80), (470, 260), (380, 420), (120, 400), (40, 250)])
    + '<circle cx="260" cy="235" r="62" fill="#0d0d0d" stroke="#dfff00" stroke-width="2"/><text x="260" y="243" text-anchor="middle" fill="#dfff00" font-family="Geist" font-weight="800" font-size="22">NUUHAVEN</text>'
    + "".join(f'<g><circle cx="{x}" cy="{y}" r="44" fill="#111" stroke="rgba(255,255,255,.2)"/><text x="{x}" y="{y+6}" text-anchor="middle" fill="#fff" font-family="Geist" font-weight="600" font-size="15">{t}</text></g>' for x, y, t in [(90, 90, "Design"), (430, 80, "Dev"), (470, 260, "Copy"), (380, 420, "Motion"), (120, 400, "Social"), (40, 250, "Brand")])
    + "</svg></div>",
    """.net{position:absolute;right:50px;top:80px;width:520px;height:470px}""",
)

# ── Festive: offer link preview (1200x630) and infographic (1080x1350) ──
FEST_CSS = """
body{background:#06140d}
.fbg{position:absolute;inset:0;background:radial-gradient(55% 70% at 80% 40%,rgba(47,179,111,.35),transparent 65%),radial-gradient(45% 60% at 5% 0%,rgba(214,40,57,.35),transparent 65%),radial-gradient(40% 40% at 50% 110%,rgba(245,197,66,.2),transparent 70%),linear-gradient(180deg,#0a2417,#040805)}
.flakes{position:absolute;inset:0;background-image:radial-gradient(circle at 20px 20px,rgba(255,255,255,.7) 1.4px,transparent 2px),radial-gradient(circle at 70px 60px,rgba(255,255,255,.45) 1px,transparent 1.6px),radial-gradient(circle at 40px 110px,rgba(255,255,255,.6) 2px,transparent 2.6px);background-size:90px 90px,130px 130px,170px 170px}
.garland{position:absolute;left:0;right:0;top:0;height:40px}
.fey{display:inline-flex;align-items:center;gap:10px;font-family:'Geist Mono';font-size:15px;letter-spacing:.18em;text-transform:uppercase;color:#ffd34d;padding:9px 16px;border-radius:999px;background:rgba(245,197,66,.1);border:1px solid rgba(245,197,66,.35)}
.red{color:#ff8a96}.gold{color:#ffd34d}
"""


def snow(w, h, n, seed=7):
    import random
    rnd = random.Random(seed)
    dots = ""
    for _ in range(n):
        x, y = rnd.uniform(0, w), rnd.uniform(0, h)
        rr = rnd.choice([1.1, 1.4, 1.8, 2.4, 3.2])
        op = rnd.uniform(0.25, 0.8) if rr < 3 else rnd.uniform(0.15, 0.35)
        dots += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr}" fill="#fff" opacity="{op:.2f}"/>'
    return f'<svg class="snow" viewBox="0 0 {w} {h}" width="{w}" height="{h}" style="position:absolute;inset:0">{dots}</svg>'


def garland(width):
    span, out, n = 120, "", 0
    cols = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0", "#dfff00"]
    d = ""
    for i in range(width // span + 1):
        x0 = i * span
        d += f"M{x0} 2 Q{x0 + span/2} 30 {x0 + span} 2 "
        for u in (0.2, 0.5, 0.8):
            x = x0 + span * u
            y = 2 + 2 * (1 - u) * u * 28
            c = cols[n % len(cols)]
            out += f'<rect x="{x-2.5}" y="{y}" width="5" height="5" rx="1" fill="#222"/><ellipse cx="{x}" cy="{y+11}" rx="4.6" ry="7" fill="{c}" style="filter:drop-shadow(0 0 6px {c})"/>'
            n += 1
    return f'<svg class="garland" viewBox="0 0 {width} 44" width="{width}" height="44"><path d="{d}" stroke="#1d3b2a" stroke-width="2" fill="none"/>{out}</svg>'


PAGES["offer"] = page(
    '<div class="fbg"></div>' + snow(1200, 630, 140) + garland(1200)
    + f"""<div class="left" style="top:70px">
      <img class="logo" src="{img('images/brand/logo-transparent.png')}">
      <div style="margin-top:auto"><span class="fey">🎄 Festive Season Special</span></div>
      <h1 style="font-size:58px;margin:18px 0 14px">Starting a business in 2027? <span class="red">The gifts are on us.</span></h1>
      <div class="sub" style="color:#d8e6dc">10% off every product, plus free hosting and a free domain for your first year.</div>
      <div class="foot"><span class="chip" style="background:#d62839;border-color:#d62839;font-weight:700">Websites from {fest(P['essential']['min'])}</span><span class="chip">Ends {C['endsLabel']}</span></div>
    </div>
    <div class="right" style="width:520px">
      <div class="tree"><img src="{img('images/festive/tree-3d.jpg')}"></div>
      <div class="badge"><b>10%</b><span>OFF</span></div>
      <div class="badge2"><b>FREE</b><span>hosting + domain<br>for 1 year</span></div>
    </div>""",
    FEST_CSS + """.tree{position:absolute;right:70px;top:60px;width:400px;height:510px;border-radius:24px;overflow:hidden;border:2px solid rgba(245,197,66,.35);box-shadow:0 30px 70px rgba(0,0,0,.6)}.tree img{width:100%;height:100%;object-fit:cover;object-position:center 40%;display:block}
    .badge{position:absolute;right:24px;top:40px;width:150px;height:150px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#ff5a69,#a3172a);display:grid;place-content:center;text-align:center;transform:rotate(-12deg);box-shadow:0 18px 40px rgba(214,40,57,.5),0 0 0 6px rgba(255,255,255,.12)}
    .badge b{font-size:58px;font-weight:900;line-height:.9}.badge span{font-family:'Geist Mono';font-size:16px;letter-spacing:.3em}
    .badge2{position:absolute;left:-10px;top:400px;width:170px;padding:16px 14px;border-radius:18px;background:#ffd34d;color:#2a1a00;text-align:center;transform:rotate(7deg);box-shadow:0 16px 36px rgba(0,0,0,.4)}
    .badge2 b{display:block;font-size:34px;font-weight:900;line-height:1}.badge2 span{display:block;font-size:14px;font-weight:700;margin-top:4px;line-height:1.25}""",
)

rows = [("Essential website", "essential"), ("Professional website", "multi"), ("Enterprise website", "enterprise"), ("Brand identity pack", "brand-basic"), ("LinkedIn page management", "linkedin")]
def mo(k):
    return '<small>/mo</small>' if P[k].get("monthly") else ""


price_rows = "".join(f'<div class="pr"><span>{t}</span><s>{r(P[k]["min"])}{mo(k)}</s><b>{fest(P[k]["min"])}{mo(k)}</b></div>' for t, k in rows)
INFOGRAPHIC = page(
    '<div class="fbg"></div>' + snow(1080, 1350, 230, 11) + garland(1080)
    + f"""<div class="ig">
      <img class="logo" style="height:54px;margin:0 auto" src="{img('images/brand/logo-transparent.png')}">
      <div style="text-align:center;margin-top:30px"><span class="fey" style="font-size:18px">🎄 Festive Season Special</span></div>
      <h1 class="igh">2027 New Business<br><span class="gold">Owner Campaign</span></h1>
      <div class="hero">
        <div class="tree"><img src="{img('images/festive/tree-3d.jpg')}"></div>
        <div class="perks">
          <div class="pk red-bg"><b>10%</b><span>OFF every product</span></div>
          <div class="pk"><b>FREE</b><span>website hosting<br>for 1 year</span></div>
          <div class="pk"><b>FREE</b><span>domain name<br>for 1 year</span></div>
        </div>
      </div>
      <div class="plist"><div class="mono ph">Festive prices · from</div>{price_rows}</div>
      <div class="cta"><div><div class="mono" style="font-size:16px;letter-spacing:.16em;color:#ffd34d;text-transform:uppercase">Offer ends {C['endsLabel']}</div>
        <div style="font-size:30px;font-weight:800;margin-top:6px">nuuhaven.com/offer</div>
        <div style="font-size:20px;font-weight:600;margin-top:8px;color:#d8e6dc">✉ tshepang@nuuhaven.com</div></div>
        <div class="wa"><span class="mono">WhatsApp</span><b>067 717 9269</b></div></div>
    </div>""",
    FEST_CSS + """
    .ig{position:absolute;inset:0;padding:74px 70px 56px;display:flex;flex-direction:column}
    .igh{text-align:center;font-size:70px;line-height:1;letter-spacing:-.035em;font-weight:900;margin:22px 0 14px}
    .hero{display:grid;grid-template-columns:330px 1fr;gap:34px;align-items:center}
    .tree{height:400px;border-radius:24px;overflow:hidden;border:2px solid rgba(245,197,66,.35);box-shadow:0 24px 60px rgba(0,0,0,.55)}
    .tree img{width:100%;height:100%;object-fit:cover;object-position:center 45%;display:block}
    .perks{display:grid;gap:16px}
    .pk{border-radius:20px;padding:16px 22px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);display:flex;align-items:center;gap:18px}
    .pk b{font-size:52px;font-weight:900;line-height:1;color:#ffd34d;min-width:150px}.pk span{font-size:22px;font-weight:600;line-height:1.25}
    .red-bg{background:linear-gradient(135deg,#ef3b4d,#a3172a);border-color:rgba(255,255,255,.3)}.red-bg b{color:#fff}
    .plist{margin-top:20px;border-radius:20px;padding:18px 26px;background:rgba(3,10,6,.82);border:1px solid rgba(255,255,255,.14)}
    .ph{font-size:15px;letter-spacing:.18em;color:#ffd34d;text-transform:uppercase;margin-bottom:6px}
    .pr small{font-size:.6em;font-weight:600;opacity:.8}
    .pr{display:grid;grid-template-columns:1fr 150px 160px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:23px}
    .pr:last-child{border-bottom:0}.pr s{color:rgba(255,255,255,.5);font-size:20px;text-align:right}.pr b{text-align:right;font-weight:800;font-size:25px}
    .cta{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding:20px 26px;border-radius:20px;background:rgba(3,10,6,.82);border:1px solid rgba(245,197,66,.35)}
    .wa{text-align:right;padding:14px 20px;border-radius:16px;background:#25d366;color:#04210f}.wa span{display:block;font-size:13px;letter-spacing:.14em;text-transform:uppercase}.wa b{font-size:28px}""",
    w=1080, h=1350,
)


LOGO_FESTIVE_SVG = os.path.join(PUB, "images", "festive", "logo-festive.svg")


def festive_logo(width):
    """The Nuuhaven logo with its Christmas dressing on top (hat, snow, lights)."""
    return (f'<div style="position:relative;width:{width}px;aspect-ratio:4521/1644;margin:0 auto">'
            f'<img src="{img("images/brand/logo-clean-transparent.png")}" style="position:absolute;inset:0;width:100%;height:100%">'
            f'<img src="file://{LOGO_FESTIVE_SVG}" style="position:absolute;inset:0;width:100%;height:100%"></div>')


def ornament(x, y, r, string):
    return (f'<line x1="{x}" y1="-10" x2="{x}" y2="{y - r - 14}" stroke="#d9b25a" stroke-width="3"/>'
            f'<rect x="{x - r * 0.28}" y="{y - r - 16}" width="{r * 0.56}" height="{r * 0.36}" rx="4" fill="url(#gold)"/>'
            f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{string})"/>'
            f'<ellipse cx="{x - r * 0.35}" cy="{y - r * 0.38}" rx="{r * 0.3}" ry="{r * 0.18}" fill="#fff" opacity=".7" transform="rotate(-30 {x - r * 0.35} {y - r * 0.38})"/>'
            f'<path d="M {x - r} {y} Q {x} {y + r * 0.35} {x + r} {y}" stroke="rgba(255,255,255,.35)" stroke-width="3" fill="none"/>')


def holly(x, y, s, flip):
    t = f'translate({x} {y}) scale({-s if flip else s} {s})'
    leaf = 'M0 0 C 20 -18 46 -14 64 -34 C 60 -22 74 -16 70 -6 C 82 -4 84 8 76 14 C 84 22 74 32 64 30 C 60 40 46 38 40 30 C 26 38 8 22 0 0 Z'
    return (f'<g transform="{t}"><path d="{leaf}" fill="url(#leaf)"/><path d="M0 0 C 24 4 46 10 70 6" stroke="#0b3d22" stroke-width="3" fill="none"/>'
            f'<g transform="rotate(64)"><path d="{leaf}" fill="url(#leaf)"/><path d="M0 0 C 24 4 46 10 70 6" stroke="#0b3d22" stroke-width="3" fill="none"/></g>'
            f'<circle cx="-6" cy="-14" r="15" fill="url(#berry)"/><circle cx="14" cy="-22" r="13" fill="url(#berry)"/><circle cx="4" cy="4" r="14" fill="url(#berry)"/>'
            f'<circle cx="-10" cy="-19" r="4" fill="#fff" opacity=".6"/><circle cx="10" cy="-27" r="3.5" fill="#fff" opacity=".6"/></g>')


def bokeh_dots(w, h, n, seed):
    import random
    rr = random.Random(seed)
    cols = ["255,179,92", "255,107,107", "125,211,255", "255,224,138", "157,255,154", "255,154,224"]
    out = ""
    for _ in range(n):
        c = rr.choice(cols)
        s = rr.uniform(60, 220)
        out += f'<div style="position:absolute;left:{rr.uniform(0, w):.0f}px;top:{rr.uniform(0, h):.0f}px;width:{s:.0f}px;height:{s:.0f}px;margin:-{s/2:.0f}px 0 0 -{s/2:.0f}px;border-radius:50%;background:radial-gradient(circle,rgba({c},.5),rgba({c},0) 70%);filter:blur(8px)"></div>'
    return out


# 2048x2048 Christmas profile picture, composed to sit inside a round crop.
PROFILE_HD = page(
    '<div class="pbg"></div>' + bokeh_dots(2048, 2048, 34, 5) + snow(2048, 2048, 260, 9)
    + f"""<svg viewBox="0 0 2048 2048" width="2048" height="2048" style="position:absolute;inset:0">
      <defs>
        <radialGradient id="o1" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a88"/><stop offset="1" stop-color="#8e1222"/></radialGradient>
        <radialGradient id="o2" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a0"/><stop offset="1" stop-color="#b5850f"/></radialGradient>
        <radialGradient id="o3" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#7ef0b0"/><stop offset="1" stop-color="#0d5a35"/></radialGradient>
        <radialGradient id="o4" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f2ff7a"/><stop offset="1" stop-color="#7f9300"/></radialGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#b98a12"/></linearGradient>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fbf74"/><stop offset="1" stop-color="#0f5a33"/></linearGradient>
        <radialGradient id="berry" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff6b78"/><stop offset="1" stop-color="#9c0f20"/></radialGradient>
        <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd36b" stop-opacity=".35"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse cx="1024" cy="1040" rx="900" ry="560" fill="url(#glow)"/>
      {ornament(700, 330, 62, "o1")}{ornament(860, 250, 48, "o2")}{ornament(1024, 380, 70, "o3")}{ornament(1190, 260, 50, "o4")}{ornament(1350, 340, 60, "o2")}
      {holly(430, 1520, 2.1, False)}{holly(1618, 1520, 2.1, True)}
    </svg>
    <div style="position:absolute;inset:0;display:grid;place-items:center"><div style="margin-top:60px">{festive_logo(1640)}</div></div>
    <div style="position:absolute;left:0;right:0;top:1395px;text-align:center"><span style="font-family:'Geist Mono';font-size:46px;letter-spacing:.28em;color:#ffd34d;text-transform:uppercase">Season's greetings · 2027</span></div>""",
    """.pbg{position:absolute;inset:0;background:radial-gradient(55% 45% at 50% 52%,rgba(223,255,0,.12),transparent 70%),radial-gradient(70% 60% at 20% 15%,rgba(214,40,57,.35),transparent 60%),radial-gradient(70% 60% at 85% 90%,rgba(31,122,77,.45),transparent 60%),linear-gradient(180deg,#0a1d12,#020403)}""",
    w=2048, h=2048,
)


PROFILE = page(
    '<div class="pbg"></div>' + snow(1080, 1080, 70, 3)
    + f'<div style="position:absolute;inset:0;display:grid;place-items:center">{festive_logo(860)}</div>',
    """.pbg{position:absolute;inset:0;background:radial-gradient(48% 48% at 50% 52%,rgba(223,255,0,.10),transparent 70%),radial-gradient(70% 70% at 50% 50%,#101010,#000)}""",
    w=1080, h=1080,
)
# Only the Christmas dressing; the logo underneath is cleaned up in Python (see clean_logo).
TRANSPARENT = page(
    f'<img src="file://{LOGO_FESTIVE_SVG}" style="position:absolute;inset:0;width:2400px;height:873px">',
    "html,body{background:transparent !important}",
    w=2400, h=873,
)


def clean_logo(size, keep_haze=False):
    """The neon logo as light over black, turned into real transparency: the dark
    smoky halo baked into the artwork goes, and so does the soft glow unless
    keep_haze (for compositing before a single dehaze pass)."""
    import numpy as np
    from PIL import Image
    # Full-size master (4521 x 1644); public/images/brand/logo-transparent.png is the web-sized copy.
    src = Image.open(os.path.join(ROOT, "assets", "brand", "logo-transparent-master.png")).convert("RGBA").resize(size, Image.LANCZOS)
    black = Image.new("RGBA", size, (0, 0, 0, 255))
    c = np.asarray(Image.alpha_composite(black, src)).astype(np.float32)[..., :3] / 255.0
    a = np.clip((c.max(axis=2) - 0.04) / 0.96, 0, 1)
    rgb = np.where(a[..., None] > 1e-4, c / np.maximum(c.max(axis=2, keepdims=True), 1e-4), 0)
    logo = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), a]) * 255).astype(np.uint8), "RGBA")
    return logo if keep_haze else dehaze(logo)


def dehaze(img):
    """Fully transparent logo: drop the soft semi-transparent glow that reads as a
    cloud behind the logo on light or coloured backgrounds, keeping crisp edges.
    The flare under the letters keeps only its bright core line."""
    import numpy as np
    from PIL import Image
    px = np.asarray(img.convert("RGBA")).astype(np.float32)
    a = px[..., 3] / 255.0
    rows = np.arange(a.shape[0], dtype=np.float32)[:, None] / a.shape[0]
    flare = np.clip((rows - 0.78) / 0.034, 0, 1)
    a = np.clip((a - 0.5) / 0.35, 0, 1) * (1 - flare) + np.clip((a - 0.82) / 0.12, 0, 1) * flare
    px[..., 3] = a * 255
    px[..., :3][a == 0] = 0
    return Image.fromarray(px.astype(np.uint8), "RGBA")


def shoot(name, html, out, w, h, transparent=False):
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, dir=os.path.dirname(__file__)) as f:
        f.write(html)
        path = f.name
    try:
        prof = os.path.join(tempfile.gettempdir(), "nuu-og-chrome")
        subprocess.run(
            [CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={prof}",
             "--allow-file-access-from-files", f"--window-size={w},{h}", "--force-device-scale-factor=1",
             "--virtual-time-budget=6000", f"--screenshot={out}", "file://" + path]
            + (["--default-background-color=00000000"] if transparent else []),
            check=True, capture_output=True,
        )
        print("wrote", os.path.relpath(out, ROOT))
    finally:
        os.remove(path)


if __name__ == "__main__":
    want = set(sys.argv[1:])
    with open(LOGO_FESTIVE_SVG, "w") as fh:
        fh.write(ART["logo"])
    if not want or "profile" in want:
        from PIL import Image
        clean_logo((2400, 873)).save(os.path.join(PUB, "images", "brand", "logo-clean-transparent.png"), optimize=True)
        shoot("profile", PROFILE, os.path.join(PUB, "images", "festive", "nuuhaven-festive-profile.png"), 1080, 1080)
        dressing = os.path.join(PUB, "images", "festive", "nuuhaven-festive-logo.png")
        shoot("logo", TRANSPARENT, dressing, 2400, 873, transparent=True)
        dehaze(Image.alpha_composite(clean_logo((2400, 873), keep_haze=True), Image.open(dressing).convert("RGBA"))).save(dressing, optimize=True)
        shoot("profile-hd", PROFILE_HD, os.path.join(PUB, "images", "festive", "nuuhaven-festive-profile-hd.png"), 2048, 2048)
    os.makedirs(os.path.join(PUB, "og"), exist_ok=True)
    os.makedirs(os.path.join(PUB, "images", "campaign"), exist_ok=True)
    for name, html in PAGES.items():
        if want and name not in want:
            continue
        png = os.path.join(PUB, "og", f"{name}.png")
        shoot(name, html, png, 1200, 630)
        # WhatsApp skips preview images much over 300 KB, so ship a JPEG.
        from PIL import Image
        Image.open(png).convert("RGB").save(png[:-4] + ".jpg", quality=86, optimize=True, progressive=True)
        os.remove(png)
    if not want or "infographic" in want:
        shoot("infographic", INFOGRAPHIC, os.path.join(PUB, "images", "campaign", "nuuhaven-2027-offer.png"), 1080, 1350)
        # The page shows a JPEG copy (about 150 KB instead of 730 KB); the PNG stays as the download.
        from PIL import Image
        Image.open(os.path.join(PUB, "images", "campaign", "nuuhaven-2027-offer.png")).convert("RGB").save(
            os.path.join(PUB, "images", "campaign", "nuuhaven-2027-offer.jpg"), quality=86, optimize=True, progressive=True)
