"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { openOffer, useFestive } from "@/lib/festive";

// The season and the 2027 New Business Owner campaign, presented the way a
// premium brand does its holiday campaign: soft drifting points of warm light
// (no cartoon snow, garlands, Santa or trees), the offer pop-up and one quiet
// offer button. Decided by date (lib/campaign.ts), so it all retires by itself.
const CampaignPopup = dynamic(() => import("./CampaignPopup"), { ssr: false });

export default function FestiveLayer() {
  const { ready, season, campaign } = useFestive();
  const [compact, setCompact] = useState(false);
  const [away, setAway] = useState(false);

  // The offer button shows its label for a few seconds, then tucks into a
  // small round button (it opens again on hover) so it never sits over content.
  useEffect(() => {
    let peek = true;
    const f = () => { setCompact(!peek || scrollY > 240); setAway(scrollY > innerHeight * 0.9); };
    f();
    const t = window.setTimeout(() => { peek = false; f(); }, 7000);
    addEventListener("scroll", f, { passive: true });
    return () => { window.clearTimeout(t); removeEventListener("scroll", f); };
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.festive = "off";
    document.documentElement.dataset.season = season ? "on" : "off";
    document.documentElement.dataset.campaign = campaign ? "on" : "off";
  }, [ready, season, campaign]);

  if (!ready || (!campaign && !season)) return null;

  return (
    <div data-festive-fx="" style={{ display: "contents" }}>
      {season && <HolidayLights />}
      {campaign && <CampaignPopup />}
      {campaign && (
        <div className="festive-dock" data-compact={compact ? "1" : "0"} data-away={away ? "1" : "0"} role="group" aria-label="2027 offer">
          <button className="festive-dock-offer" onClick={() => openOffer("dock")}>
            <span aria-hidden="true" className="festive-dock-mark">%</span>
            <span className="festive-dock-label">2027 offer · 10% off</span>
          </button>
        </div>
      )}
    </div>
  );
}

/** Soft, slow points of warm light drifting down the page, like out-of-focus
 *  holiday lights in a premium ad. Fixed positions so the layout never shifts. */
const LIGHTS = Array.from({ length: 22 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 9301 + n * 49297) + 1) / 2);
  return {
    left: `${(r(1) * 100).toFixed(1)}%`,
    size: Math.round(6 + r(2) * 26),
    dur: (18 + r(3) * 22).toFixed(1),
    delay: (-r(4) * 30).toFixed(1),
    hue: i % 5 === 0 ? "lime" : i % 3 === 0 ? "white" : "gold",
    blur: Math.round(2 + r(5) * 10),
  };
});

function HolidayLights() {
  return (
    <div className="holiday-lights" aria-hidden="true">
      {LIGHTS.map((l, i) => (
        <i key={i} className={`hl hl--${l.hue}`} style={{ left: l.left, width: l.size, height: l.size, animationDuration: `${l.dur}s`, animationDelay: `${l.delay}s`, filter: `blur(${l.blur}px)` }} />
      ))}
    </div>
  );
}
