"use client";

import { useId, useMemo, useRef } from "react";
import { treeSvg } from "./art";
import { burst } from "./burst";
import { santaSay } from "@/lib/festive";

/** The decorated tree. Click the star for fireworks. */
export default function ChristmasTree({ width = 240, className = "", interactive = true }: { width?: number | string; className?: string; interactive?: boolean }) {
  const raw = useId();
  const id = "tr" + raw.replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => treeSvg({ id }), [id]);
  const box = useRef<HTMLDivElement>(null);

  const star = () => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const x = r.left + r.width / 2;
    const y = r.top + r.height * (22 / 260);
    burst(x, y, "firework", 70);
    window.setTimeout(() => burst(x - 60, y + 30, "firework", 40), 260);
    window.setTimeout(() => burst(x + 60, y + 20, "firework", 40), 480);
    santaSay("You found the star! Merry Christmas from Nuuhaven.");
  };

  return (
    <div ref={box} className={`xmas-tree ${className}`} style={{ position: "relative", width, aspectRatio: "200 / 260" }}>
      <div style={{ width: "100%", height: "100%" }} dangerouslySetInnerHTML={{ __html: html }} />
      {interactive && (
        <button className="xmas-star" onClick={star} aria-label="Light the star" title="Light the star" />
      )}
    </div>
  );
}
