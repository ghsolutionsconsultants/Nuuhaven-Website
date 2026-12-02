"use client";

import { useEffect, useState } from "react";

// A string of fairy lights hanging under the navigation bar.
const COLORS = ["#ff4d5e", "#ffd34d", "#2fd47f", "#7ee0ff", "#ff9ae0", "#dfff00"];

export default function NavGarland() {
  const [w, setW] = useState(0);
  useEffect(() => {
    const f = () => setW(innerWidth);
    f();
    addEventListener("resize", f);
    return () => removeEventListener("resize", f);
  }, []);
  if (!w) return null;

  const span = w < 640 ? 110 : 150;
  const sag = w < 640 ? 9 : 12;
  const segs = Math.ceil(w / span);
  let d = "";
  const bulbs: { x: number; y: number; c: string; i: number }[] = [];
  let n = 0;
  for (let i = 0; i < segs; i++) {
    const x0 = i * span;
    d += `M${x0} 1 Q${x0 + span / 2} ${1 + sag * 2} ${x0 + span} 1 `;
    for (const u of [0.2, 0.5, 0.8]) {
      const x = x0 + span * u;
      const y = 1 + 2 * (1 - u) * u * sag * 2;
      bulbs.push({ x, y, c: COLORS[n % COLORS.length], i: n });
      n++;
    }
  }

  return (
    <svg className="nav-garland" width={w} height={sag + 22} viewBox={`0 0 ${w} ${sag + 22}`} aria-hidden="true">
      <path d={d} stroke="#1d3b2a" strokeWidth="1.6" fill="none" />
      {bulbs.map((b) => (
        <g key={b.i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`}>
          <circle cx="0" cy="9" r="8" fill={b.c} opacity="0.22" />
          <rect x="-2" y="0" width="4" height="4" rx="1" fill="#2a2a2a" />
          <ellipse className="bulb" cx="0" cy="9" rx="3.6" ry="5.4" fill={b.c} style={{ animationDelay: `${((b.i * 0.53) % 3).toFixed(2)}s` }} />
        </g>
      ))}
    </svg>
  );
}
