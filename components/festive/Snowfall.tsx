"use client";

import { useEffect, useRef } from "react";

// Sitewide snowfall. Three depths of flakes: tiny distant specks, soft mid
// flakes and a few big out-of-focus ones up front, plus the odd six-armed
// crystal. Wind follows the pointer, flakes drift with scroll, and the whole
// thing sleeps when the tab is hidden.

type Flake = { x: number; y: number; r: number; z: number; vy: number; phase: number; sway: number; crystal: boolean; rot: number; vr: number };

function sprite(r: number, light: boolean) {
  const c = document.createElement("canvas");
  const s = Math.ceil(r * 2 + 4);
  c.width = c.height = s;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, r);
  if (light) {
    // On paper-white pages a pure white flake vanishes: give it a cool rim.
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.55, "rgba(214,228,242,0.95)");
    grd.addColorStop(1, "rgba(120,150,185,0)");
  } else {
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.5, "rgba(255,255,255,0.75)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
  }
  g.fillStyle = grd;
  g.beginPath();
  g.arc(s / 2, s / 2, r, 0, Math.PI * 2);
  g.fill();
  return c;
}

function drawCrystal(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, light: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.strokeStyle = light ? "rgba(96,132,172,0.85)" : "rgba(255,255,255,0.9)";
  ctx.lineWidth = Math.max(1, r * 0.14);
  ctx.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.26, -r * 0.78);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.26, -r * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}

export default function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones: native resolution is plenty for soft flakes, and 30 fps keeps scrolling smooth.
    const phone = matchMedia("(pointer: coarse)").matches || innerWidth < 700;
    let skip = false;

    let w = 0, h = 0, dpr = 1;
    const flakes: Flake[] = [];
    let light = document.documentElement.dataset.theme === "light";
    let sprites = [sprite(3, light), sprite(6, light), sprite(10, light)];
    let wind = 0, windTarget = 0;
    let lastY = scrollY;
    let scrollKick = 0;
    let raf = 0;
    let last = performance.now();

    const make = (top: boolean): Flake => {
      const z = Math.random();
      const depth = z < 0.6 ? 0 : z < 0.93 ? 1 : 2;
      const r = depth === 0 ? 0.8 + Math.random() * 1.2 : depth === 1 ? 1.8 + Math.random() * 1.8 : 4 + Math.random() * 4;
      return {
        x: Math.random() * w,
        y: top ? -20 - Math.random() * h * 0.3 : Math.random() * h,
        r, z: depth,
        vy: (18 + r * 9) * (0.75 + Math.random() * 0.5),
        phase: Math.random() * Math.PI * 2,
        sway: 10 + Math.random() * 26,
        crystal: depth === 1 && Math.random() < 0.12,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.8,
      };
    };

    const resize = () => {
      dpr = phone ? 0.5 : Math.min(devicePixelRatio || 1, 1.5);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(phone ? 45 : 170, (w * h) / 8500));
      while (flakes.length < target) flakes.push(make(false));
      flakes.length = target;
    };

    const onMove = (e: PointerEvent) => { windTarget = ((e.clientX / w) - 0.5) * 60; };
    const onScroll = () => { scrollKick += (scrollY - lastY) * 0.35; lastY = scrollY; };
    const theme = new MutationObserver(() => {
      light = document.documentElement.dataset.theme === "light";
      sprites = [sprite(3, light), sprite(6, light), sprite(10, light)];
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const tick = (now: number) => {
      if (phone && (skip = !skip)) { raf = requestAnimationFrame(tick); return; }
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      wind += (windTarget + Math.sin(now / 4200) * 14 - wind) * Math.min(1, dt * 0.8);
      scrollKick *= Math.pow(0.02, dt);
      ctx.clearRect(0, 0, w, h);
      const t = now / 1000;
      for (const f of flakes) {
        const par = f.z === 0 ? 0.35 : f.z === 1 ? 0.7 : 1.2;
        f.y += (f.vy - scrollKick * par * 2) * dt;
        f.x += (wind * par + Math.sin(t * 0.9 + f.phase) * f.sway * 0.35) * dt;
        f.rot += f.vr * dt;
        if (f.y > h + 20) Object.assign(f, make(true), { y: -12 });
        if (f.y < -40) f.y = h + 10;
        if (f.x > w + 20) f.x = -18;
        if (f.x < -20) f.x = w + 18;
        if (f.crystal) {
          ctx.globalAlpha = light ? 0.9 : 0.8;
          drawCrystal(ctx, f.x, f.y, f.r * 2.4, f.rot, light);
          continue;
        }
        const s = sprites[f.z];
        const size = f.r * 2.6;
        ctx.globalAlpha = f.z === 2 ? 0.45 : f.z === 1 ? 0.85 : 0.7;
        ctx.drawImage(s, f.x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };

    resize();
    if (reduce) {
      // A still dusting of snow, no motion.
      flakes.forEach((f) => { const s = sprites[f.z]; const size = f.r * 2.6; ctx.globalAlpha = 0.6; ctx.drawImage(s, f.x - size / 2, f.y - size / 2, size, size); });
      return () => theme.disconnect();
    }
    raf = requestAnimationFrame(tick);
    addEventListener("resize", resize);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf);
      theme.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="festive-snow" />;
}
