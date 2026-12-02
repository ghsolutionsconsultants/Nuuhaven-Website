"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { SANTA_SVG, SANTA_VIEWBOX as V } from "./art";
import { CAMPAIGN, SANTA_EVENT, afterIntro, isCampaignLive, isNewYear, openOffer, setPref, usePref } from "@/lib/festive";
import { burst } from "./burst";

// Father Christmas, out and about on the site. He drops in by parachute from
// the sleigh, then wanders the bottom of the screen, hops up to sit on
// headings, waves, laughs, chats, and can be picked up and dropped.

type Mode = "wait" | "float" | "stand" | "walk" | "leap" | "perch" | "fall" | "held";
type Bubble = { kind: "say"; text: string } | { kind: "menu" } | null;

const HELLO: Record<string, string> = {
  "/": "Ho ho ho! Starting a business in 2027? I brought you a gift. Tap me.",
  "/work": "Every one of these is live. That's a nice list.",
  "/about": "Ho ho ho! Even I needed a brand once.",
  "/tools": "Free tools. No wrapping paper required.",
  "/tools/estimator": "Psst: the festive 10% shows up in your estimate.",
  "/contact": "Mention the festive offer. I'll put in a good word.",
  "/offer": "10% off and a free year of hosting. Now that's a gift.",
  "/freelancer": "Elves wanted! Well... freelancers.",
};
const IDLE = [
  "Websites from R3,500. Cheaper than feeding nine reindeer.",
  `The festive offer ends ${CAMPAIGN.endsLabel}. Don't leave it under the tree.`,
  "New year, new business, new website?",
  "Drag me somewhere. I don't mind.",
  "Free hosting and a domain for a year. Ho ho ho!",
  "I've checked this list twice. Your business should be on it.",
];
const PERCH = ["Good view from up here.", "Mind if I sit here?", "Ho ho! Comfy heading."];

const pick = <T,>(a: T[]) => a[(Math.random() * a.length) | 0];

function once(key: string) {
  try {
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
    return true;
  } catch {
    return true;
  }
}

/** First line of a heading's text: what he can sit on. */
function lineBox(el: Element) {
  const r = document.createRange();
  r.selectNodeContents(el);
  const rects = Array.from(r.getClientRects()).filter((x) => x.width > 4 && x.height > 4);
  if (!rects.length) return null;
  const top = Math.min(...rects.map((x) => x.top));
  const first = rects.filter((x) => Math.abs(x.top - top) < 6);
  return { top, left: Math.min(...first.map((x) => x.left)), right: Math.max(...first.map((x) => x.right)) };
}

export default function SantaCompanion() {
  const path = usePathname();
  const snow = usePref("snow");
  const wrap = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLDivElement>(null);
  const [bubble, setBubble] = useState<Bubble>(null);
  const bubbleRef = useRef<Bubble>(null);
  const brain = useRef<{ react: (pose: string, secs: number) => void; drop: (x: number, y: number) => void } | null>(null);
  const sayTimer = useRef(0);

  const pathRef = useRef(path);
  useEffect(() => { bubbleRef.current = bubble; }, [bubble]);
  useEffect(() => { pathRef.current = path; }, [path]);

  const say = useCallback((text: string, secs = 5) => {
    if (bubbleRef.current?.kind === "menu") return;
    setBubble({ kind: "say", text });
    window.clearTimeout(sayTimer.current);
    sayTimer.current = window.setTimeout(() => setBubble((b) => (b?.kind === "say" ? null : b)), secs * 1000);
  }, []);

  // ── the brain ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = wrap.current;
    const body = fig.current;
    if (!el || !body) return;
    const touch = matchMedia("(pointer: coarse)").matches;

    let W = 78;
    let s = W / V.w;
    const st = {
      mode: "wait" as Mode,
      x: -200, y: -200, vy: 0,
      target: 0, until: 0, facing: 1,
      perch: null as Element | null, perchDx: 0,
      leap: { x0: 0, y0: 0, x1: 0, y1: 0, t: 0, T: 1, el: null as Element | null, dx: 0 },
      act: "", actUntil: 0,
      grab: { dx: 0, dy: 0, sx: 0, sy: 0, moved: false, id: -1, down: false },
      nextIdleLine: performance.now() + 25000,
    };
    let floor = innerHeight - 10;
    let raf = 0;
    let last = performance.now();
    let pose = "";

    const measure = () => {
      W = innerWidth < 640 ? 56 : innerWidth < 1100 ? 68 : 78;
      s = W / V.w;
      el.style.width = `${W}px`;
      el.style.height = `${W * (V.h / V.w)}px`;
      el.style.setProperty("--santa-w", `${W}px`);
      floor = innerHeight - (innerWidth < 640 ? 8 : 12);
    };
    measure();

    const feetOff = () => (V.feet - V.y) * s;
    // Keep clear of the festive dock (bottom left) and the contact buttons (bottom right).
    let dockRight = 0;
    let dockAt = 0;
    const minX = () => {
      const t = performance.now();
      if (t - dockAt > 400) {
        dockAt = t;
        const d = document.querySelector(".festive-dock");
        dockRight = d ? d.getBoundingClientRect().right : 0;
      }
      return Math.max(dockRight, innerWidth < 640 ? 66 : 70) + W / 2 + 12;
    };
    const maxX = () => innerWidth - (innerWidth < 640 ? 78 + W / 2 : 110);
    const clampX = (x: number) => Math.max(minX(), Math.min(maxX(), x));
    const now = () => performance.now();

    const setPose = (p: string) => {
      if (p === pose) return;
      pose = p;
      body.dataset.pose = p;
    };

    const perches = () => {
      if (touch || innerWidth < 900) return [];
      const out: { el: Element; top: number; left: number; right: number }[] = [];
      document.querySelectorAll("main h1, main h2, [data-santa-perch]").forEach((h) => {
        if (h.closest("[data-santa-avoid], [role=dialog]")) return;
        const b = lineBox(h);
        if (!b) return;
        if (b.right - b.left < W * 1.4 || b.top < 150 || b.top > floor - 190 || b.left < 40 || b.right > innerWidth - 40) return;
        out.push({ el: h, ...b });
      });
      return out;
    };

    const leapTo = (x1: number, y1: number, target: Element | null, dx = 0) => {
      const dist = Math.hypot(x1 - st.x, y1 - st.y);
      st.leap = { x0: st.x, y0: st.y, x1, y1, t: 0, T: Math.min(1.1, 0.55 + dist / 1800), el: target, dx };
      st.facing = x1 >= st.x ? 1 : -1;
      st.mode = "leap";
      setPose("jump");
    };

    const stand = (secs = 2 + Math.random() * 3) => {
      st.mode = "stand";
      st.until = now() + secs * 1000;
    };

    const decide = () => {
      const roll = Math.random();
      const ps = perches();
      if (ps.length && roll < 0.38) {
        const p = pick(ps);
        const x = p.left + W * 0.55 + Math.random() * Math.max(1, p.right - p.left - W * 1.1);
        leapTo(x, p.top + (V.feet - V.hip) * s - 3, p.el, x - p.left);
        return;
      }
      if (roll < 0.85) {
        let t = clampX(minX() + Math.random() * (maxX() - minX()));
        if (Math.abs(t - st.x) < 120) t = clampX(st.x + (st.x > innerWidth / 2 ? -1 : 1) * (140 + Math.random() * 200));
        st.target = t;
        st.mode = "walk";
        return;
      }
      st.act = Math.random() < 0.5 ? "wave" : "laugh";
      st.actUntil = now() + 2200;
      if (st.act === "laugh") say("Ho ho ho!", 2.4);
      stand(2.4);
    };

    const react = (p: string, secs: number) => {
      st.act = p;
      st.actUntil = now() + secs * 1000;
    };
    const drop = (x: number, y: number) => {
      if (st.mode !== "wait") return;
      st.x = x;
      st.y = y;
      st.mode = "float";
    };
    brain.current = { react, drop };

    // fallback: no sleigh came, so walk in from the side
    let enterTimer = 0;
    const offIntro = afterIntro(() => {
      enterTimer = window.setTimeout(() => {
        if (st.mode !== "wait") return;
        st.x = -W;
        st.y = floor;
        st.target = clampX(innerWidth * 0.3);
        st.mode = "walk";
      }, 7000);
    });

    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const n = t;

      switch (st.mode) {
        case "wait":
          break;
        case "float": {
          st.y += 120 * dt;
          st.x += Math.sin(n / 600) * 22 * dt;
          setPose("float");
          if (st.y >= floor) {
            st.y = floor;
            st.x = clampX(st.x);
            stand(3);
            react("wave", 2.6);
            const p = pathRef.current;
            const hello = isNewYear() ? "Happy New Year! 2027 is here. Ho ho ho!" : HELLO[p];
            if (hello && once(`nuu-santa:${p}`)) window.setTimeout(() => say(hello, 6), 400);
          }
          break;
        }
        case "stand": {
          if (st.x < minX() - 1) { st.target = clampX(st.x); st.mode = "walk"; break; }
          if (n > st.until) decide();
          break;
        }
        case "walk": {
          st.target = clampX(st.target);
          const d = st.target - st.x;
          const speed = (innerWidth < 640 ? 46 : 70) * (1 + Math.min(1, Math.abs(d) / 600) * 0.3);
          st.facing = d >= 0 ? 1 : -1;
          st.x += Math.sign(d) * Math.min(Math.abs(d), speed * dt);
          st.y = floor;
          if (Math.abs(d) < 1) stand();
          break;
        }
        case "leap": {
          const L = st.leap;
          L.t += dt;
          let x1 = L.x1, y1 = L.y1;
          if (L.el) {
            const b = lineBox(L.el);
            if (b) { x1 = b.left + L.dx; y1 = b.top + (V.feet - V.hip) * s - 3; }
          }
          const u = Math.min(1, L.t / L.T);
          const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          const arc = Math.max(70, Math.abs(y1 - L.y0) * 0.35);
          st.x = L.x0 + (x1 - L.x0) * e;
          st.y = L.y0 + (y1 - L.y0) * e - arc * 4 * u * (1 - u);
          if (u >= 1) {
            if (L.el) {
              st.mode = "perch";
              st.perch = L.el;
              st.perchDx = L.dx;
              st.until = n + 6000 + Math.random() * 5000;
              if (Math.random() < 0.6) window.setTimeout(() => say(pick(PERCH), 3.5), 300);
            } else {
              st.y = floor;
              stand(1.5);
            }
          }
          break;
        }
        case "perch": {
          const b = st.perch?.isConnected ? lineBox(st.perch) : null;
          if (!b || b.top < 90 || b.top > floor - 60) {
            st.mode = "fall";
            st.vy = 0;
            st.perch = null;
            break;
          }
          st.x = b.left + st.perchDx;
          st.y = b.top + (V.feet - V.hip) * s - 3;
          if (n > st.until) {
            st.perch = null;
            leapTo(clampX(st.x + (Math.random() < 0.5 ? -1 : 1) * 120), floor, null);
          }
          break;
        }
        case "fall": {
          st.vy += 2400 * dt;
          st.y += st.vy * dt;
          if (st.y >= floor) {
            const hard = st.vy > 900;
            st.y = floor;
            st.vy = 0;
            st.x = clampX(st.x);
            react("land", 0.35);
            stand(hard ? 2.5 : 1.5);
            if (hard) window.setTimeout(() => say("Ho! I'm OK.", 2.5), 350);
          }
          break;
        }
        case "held":
          break;
      }

      // pose
      const acting = n < st.actUntil ? st.act : "";
      if (st.mode === "walk") setPose("walk");
      else if (st.mode === "perch") setPose(acting === "wave" ? "sit-wave" : "sit");
      else if (st.mode === "held") setPose("held");
      else if (st.mode === "float") setPose("float");
      else if (st.mode === "leap") setPose("jump");
      else if (st.mode === "fall") setPose("held");
      else setPose(acting || "idle");

      // chit-chat now and then
      if ((st.mode === "stand" || st.mode === "perch") && n > st.nextIdleLine) {
        st.nextIdleLine = n + 35000 + Math.random() * 25000;
        if (!bubbleRef.current) say(pick(IDLE.filter((l) => isCampaignLive() || !/offer|hosting/.test(l))), 5.5);
      }

      // place him
      el.style.transform = `translate3d(${(st.x - W / 2).toFixed(1)}px, ${(st.y - feetOff()).toFixed(1)}px, 0)`;
      if (body.dataset.facing !== String(st.facing)) { body.dataset.facing = String(st.facing); body.style.transform = `scaleX(${st.facing})`; }
      const side = st.x < 170 ? "left" : st.x > innerWidth - 170 ? "right" : "mid";
      if (el.dataset.side !== side) el.dataset.side = side;
      const ready = st.mode === "wait" ? "0" : "1";
      if (el.dataset.ready !== ready) el.dataset.ready = ready;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // ── pointer: tap for the menu, drag to carry him ──
    const onDown = (e: PointerEvent) => {
      if (st.mode === "wait") return;
      st.grab = { dx: st.x - e.clientX, dy: st.y - e.clientY, sx: e.clientX, sy: e.clientY, moved: false, id: e.pointerId, down: true };
      (e.target as Element).setPointerCapture?.(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const g = st.grab;
      if (!g.down || e.pointerId !== g.id) return;
      if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 7) {
        g.moved = true;
        st.mode = "held";
        st.perch = null;
        setBubble(null);
        say("Whoa! Gently now!", 2.5);
      }
      if (g.moved) {
        st.x = Math.max(W / 2, Math.min(innerWidth - W / 2, e.clientX + g.dx));
        st.y = Math.max(feetOff(), Math.min(floor, e.clientY + g.dy));
      }
    };
    const onUp = (e: PointerEvent) => {
      const g = st.grab;
      if (!g.down || e.pointerId !== g.id) return;
      g.down = false;
      if (g.moved) {
        st.mode = "fall";
        st.vy = 0;
      } else {
        setBubble((b) => (b?.kind === "menu" ? null : { kind: "menu" }));
        if (st.mode === "walk") stand(6);
        else if (st.mode === "stand") st.until = now() + 6000;
        react("wave", 1.6);
      }
    };
    el.addEventListener("pointerdown", onDown);
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", onUp);
    addEventListener("pointercancel", onUp);

    const onSay = (e: Event) => say((e as CustomEvent<string>).detail, 4.5);
    const onSleigh = () => {
      if (st.mode === "wait" || st.mode === "held") return;
      react("wave", 2.5);
      if (Math.random() < 0.6) say(pick(["There goes Rudolph!", "Catch that gift!", "That's my ride!"]), 3);
    };
    const onDrop = (e: Event) => { const d = (e as CustomEvent<{ x: number; y: number }>).detail; drop(d.x, d.y); };
    addEventListener(SANTA_EVENT, onSay);
    addEventListener("nuu:sleigh", onSleigh);
    addEventListener("nuu:santa-drop", onDrop);
    addEventListener("resize", measure);
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    document.addEventListener("visibilitychange", vis);

    return () => {
      cancelAnimationFrame(raf);
      offIntro();
      window.clearTimeout(enterTimer);
      el.removeEventListener("pointerdown", onDown);
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener(SANTA_EVENT, onSay);
      removeEventListener("nuu:sleigh", onSleigh);
      removeEventListener("nuu:santa-drop", onDrop);
      removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", vis);
    };
    // The brain lives for the whole visit; the page hello is handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A hello for each page, once per visit (after he has landed).
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (wrap.current?.dataset.ready !== "1") return;
      const hello = HELLO[path];
      if (hello && once(`nuu-santa:${path}`)) {
        brain.current?.react("wave", 2.4);
        say(hello, 6);
      }
    }, 2200);
    return () => window.clearTimeout(id);
  }, [path, say]);

  const close = () => setBubble(null);
  const ho = () => {
    close();
    brain.current?.react("laugh", 2.4);
    say("Ho ho ho! Merry Christmas!", 3);
    const r = wrap.current?.getBoundingClientRect();
    if (r) burst(r.left + r.width / 2, r.top + r.height * 0.3, "confetti", 60);
  };

  return (
    <div ref={wrap} className="santa" data-ready="0">
      {bubble && (
        <div className="santa-bubble" role={bubble.kind === "menu" ? "menu" : "status"} onPointerDown={(e) => e.stopPropagation()}>
          {bubble.kind === "say" ? (
            <span>{bubble.text}</span>
          ) : (
            <div className="santa-menu">
              <strong>Ho ho ho! What can I do for you?</strong>
              {isCampaignLive() && (
                <button role="menuitem" onClick={() => { close(); openOffer("santa"); }}>🎁 Show me the festive offer</button>
              )}
              <button role="menuitem" onClick={ho}>🎉 Ho ho ho!</button>
              <button role="menuitem" onClick={() => { setPref("snow", !snow); close(); }}>❄️ {snow ? "Stop the snow" : "Let it snow"}</button>
              <button role="menuitem" onClick={() => setPref("santa", false)}>👋 Hide Santa</button>
            </div>
          )}
        </div>
      )}
      <div
        ref={fig}
        className="santa-fig"
        data-pose="idle"
        role="button"
        tabIndex={0}
        aria-label="Father Christmas. Tap for the festive menu, or drag him around."
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setBubble((b) => (b?.kind === "menu" ? null : { kind: "menu" })); } if (e.key === "Escape") close(); }}
        dangerouslySetInnerHTML={{ __html: SANTA_SVG }}
      />
    </div>
  );
}
