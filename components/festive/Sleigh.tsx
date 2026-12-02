"use client";

import { useEffect, useRef, useState } from "react";
import { sleighSvg, GIFT_SVG } from "./art";
import { afterIntro, isCampaignLive, openOffer } from "@/lib/festive";
import { burst } from "./burst";

// The sleigh crosses the sky now and then. First pass: Santa jumps out by
// parachute. Later passes drop a gift; open it for the festive offer.

type Gift = { id: number; x: number; y: number; landY: number; dur: number; landed: boolean };

export default function Sleigh({ dropSanta }: { dropSanta: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  const trail = useRef<HTMLDivElement>(null);
  const [withSanta, setWithSanta] = useState(dropSanta);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const giftsRef = useRef<Gift[]>([]);
  useEffect(() => { giftsRef.current = gifts; }, [gifts]);

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    let raf = 0;
    let timer = 0;
    let passes = 0;
    let santaAboard = dropSanta;
    let gid = 0;

    const fly = () => {
      passes++;
      const mobile = innerWidth < 640;
      const w = mobile ? 190 : 300;
      const h = w * (70 / 330);
      const dir = passes % 2 === 1 ? 1 : -1;
      const baseY = (mobile ? 92 : 100) + Math.random() * (mobile ? 40 : 90);
      const dur = (mobile ? 5200 : 7600) + Math.random() * 1500;
      const start = performance.now();
      const dropAt = santaAboard ? 0.38 + Math.random() * 0.12 : 0.3 + Math.random() * 0.4;
      let dropped = false;
      let lastSpark = 0;
      node.style.width = `${w}px`;
      node.style.display = "block";
      node.dataset.dir = dir > 0 ? "r" : "l";
      dispatchEvent(new Event("nuu:sleigh"));

      const step = (t: number) => {
        const u = (t - start) / dur;
        if (u >= 1) {
          node.style.display = "none";
          schedule();
          return;
        }
        const span = innerWidth + w * 2;
        const x = dir > 0 ? -w + u * span : innerWidth + w - u * span - w;
        const y = baseY + Math.sin(u * Math.PI * 3) * 14 - Math.sin(u * Math.PI) * 24;
        const slope = Math.cos(u * Math.PI * 3) * 3 - Math.cos(u * Math.PI) * 4;
        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(-slope * dir).toFixed(2)}deg) scaleX(${dir})`;

        // sparkle trail from the runners
        if (t - lastSpark > (mobile ? 150 : 70) && trail.current) {
          lastSpark = t;
          const sp = document.createElement("i");
          sp.className = "sleigh-spark";
          sp.textContent = Math.random() < 0.5 ? "✦" : "•";
          const tx = dir > 0 ? x + w * 0.06 : x + w * 0.94;
          sp.style.left = `${tx}px`;
          sp.style.top = `${y + h * 0.82}px`;
          sp.style.color = ["#ffd34d", "#ffffff", "#dfff00", "#7ee0ff"][(Math.random() * 4) | 0];
          trail.current.appendChild(sp);
          window.setTimeout(() => sp.remove(), 1100);
        }

        if (!dropped && u >= dropAt) {
          dropped = true;
          const sx = dir > 0 ? x + w * 0.24 : x + w * 0.76;
          if (santaAboard) {
            santaAboard = false;
            setWithSanta(false);
            dispatchEvent(new CustomEvent("nuu:santa-drop", { detail: { x: sx, y: y + h } }));
          } else if (isCampaignLive() && giftsRef.current.length < 1) {
            const floor = innerHeight - (mobile ? 8 : 12);
            const gx = Math.max(mobile ? 100 : 150, Math.min(innerWidth - (mobile ? 90 : 130), sx));
            const gy = y + h * 0.4;
            const id = ++gid;
            const g: Gift = { id, x: gx, y: gy, landY: floor, dur: Math.max(2.2, (floor - gy) / 95), landed: false };
            setGifts((a) => [...a, g]);
            window.setTimeout(() => setGifts((a) => a.map((q) => (q.id === id ? { ...q, landed: true } : q))), g.dur * 1000);
            window.setTimeout(() => setGifts((a) => a.filter((q) => q.id !== id)), g.dur * 1000 + 30000);
          }
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const schedule = () => {
      if (passes >= 6) return;
      const wait = passes === 0 ? 1600 : 55000 + Math.random() * 35000;
      timer = window.setTimeout(() => {
        if (document.hidden) { schedule(); return; }
        fly();
      }, wait);
    };
    const off = afterIntro(schedule);
    return () => { off(); cancelAnimationFrame(raf); window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (g: Gift, e: React.MouseEvent) => {
    burst(e.clientX, e.clientY, "confetti", 80);
    setGifts((a) => a.filter((q) => q.id !== g.id));
    window.setTimeout(() => openOffer("gift"), 250);
  };

  return (
    <>
      <div ref={trail} className="sleigh-trail" aria-hidden="true" />
      <div ref={el} className="sleigh" aria-hidden="true" dangerouslySetInnerHTML={{ __html: sleighSvg(withSanta) }} />
      {gifts.map((g) => (
        <button
          key={g.id}
          className={`gift-drop${g.landed ? " landed" : ""}`}
          aria-label="A gift fell from the sleigh. Open it for the festive offer."
          onClick={(e) => open(g, e)}
          style={{ ["--gx" as string]: `${g.x}px`, ["--gy" as string]: `${g.y}px`, ["--gland" as string]: `${g.landY}px`, ["--gdur" as string]: `${g.dur}s` }}
        >
          <span className="gift-art" dangerouslySetInnerHTML={{ __html: GIFT_SVG }} />
          <span className="gift-tip">Open me</span>
        </button>
      ))}
    </>
  );
}
