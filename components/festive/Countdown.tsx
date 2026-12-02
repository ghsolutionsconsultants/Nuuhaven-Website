"use client";

import { msTo, split, useNow } from "@/lib/festive";

/** Days · hours · minutes · seconds to a moment. */
export default function Countdown({ to, label, tone = "auto", compact = false }: { to: string; label?: string; tone?: "auto" | "light" | "dark"; compact?: boolean }) {
  const now = useNow(1000);
  const left = now === null ? null : split(msTo(to, now));
  const cells: [string, number | null][] = [
    ["days", left?.d ?? null],
    ["hrs", left?.h ?? null],
    ["min", left?.m ?? null],
    ["sec", left?.s ?? null],
  ];
  return (
    <div className={`countdown countdown--${tone}${compact ? " countdown--compact" : ""}`} role="timer" aria-label={label}>
      {label && <div className="countdown-label">{label}</div>}
      <div className="countdown-cells">
        {cells.map(([k, v]) => (
          <div key={k} className="countdown-cell">
            <span className="countdown-num">{v === null ? "--" : String(v).padStart(2, "0")}</span>
            <span className="countdown-unit">{k}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
