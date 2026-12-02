// Confetti / firework bursts on a throwaway full-screen canvas.

const COLORS = ["#ff4d5e", "#ffd34d", "#dfff00", "#7ee0ff", "#ffffff", "#2fb36f", "#ff9ae0"];

type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; r: number; spin: number; a: number; kind: 0 | 1 };

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let parts: P[] = [];
let raf = 0;

function ensure() {
  if (canvas) return;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", pointerEvents: "none", zIndex: "100000" });
  document.body.appendChild(canvas);
  ctx = canvas.getContext("2d");
  size();
  addEventListener("resize", size);
}

function size() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function frame() {
  if (!ctx || !canvas) return;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  const dt = 1 / 60;
  parts = parts.filter((p) => (p.life += dt) < p.max);
  for (const p of parts) {
    p.vy += (p.kind ? 320 : 140) * dt;
    p.vx *= 0.985;
    p.vy *= 0.985;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.a += p.spin * dt;
    const fade = 1 - p.life / p.max;
    ctx.globalAlpha = Math.max(0, fade);
    ctx.fillStyle = p.c;
    if (p.kind) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.a);
      ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + fade * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  if (parts.length) raf = requestAnimationFrame(frame);
  else {
    raf = 0;
    canvas.remove();
    removeEventListener("resize", size);
    canvas = null;
    ctx = null;
  }
}

/** kind "firework" = round sparks in a ring, "confetti" = tumbling paper. */
export function burst(x: number, y: number, kind: "firework" | "confetti" = "confetti", count = 70) {
  if (typeof window === "undefined") return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  ensure();
  for (let i = 0; i < count; i++) {
    const a = kind === "firework" ? (i / count) * Math.PI * 2 + Math.random() * 0.2 : -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
    const sp = kind === "firework" ? 160 + Math.random() * 160 : 220 + Math.random() * 380;
    parts.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0,
      max: 1.1 + Math.random() * 0.9,
      c: COLORS[(Math.random() * COLORS.length) | 0],
      r: kind === "firework" ? 2 + Math.random() * 1.6 : 4 + Math.random() * 3,
      spin: (Math.random() - 0.5) * 14,
      a: Math.random() * 6,
      kind: kind === "firework" ? 0 : 1,
    });
  }
  if (!raf) raf = requestAnimationFrame(frame);
}

/** A short fireworks show (New Year). */
export function fireworksShow(n = 6) {
  for (let i = 0; i < n; i++) {
    setTimeout(() => burst(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.35), "firework", 60), i * 420);
  }
}
