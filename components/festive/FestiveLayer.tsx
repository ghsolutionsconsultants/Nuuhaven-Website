"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { openOffer, setPref, useFestive, usePref } from "@/lib/festive";
import { fireworksShow } from "./burst";

// Everything festive hangs off this one component. It decides by date (see
// lib/campaign.ts), so the decorations retire themselves after the season.
const Snowfall = dynamic(() => import("./Snowfall"), { ssr: false });
const SantaCompanion = dynamic(() => import("./SantaCompanion"), { ssr: false });
const Sleigh = dynamic(() => import("./Sleigh"), { ssr: false });
const NavGarland = dynamic(() => import("./NavGarland"), { ssr: false });
const CampaignPopup = dynamic(() => import("./CampaignPopup"), { ssr: false });

export default function FestiveLayer() {
  const { ready, season, campaign, newYear } = useFestive();
  const snow = usePref("snow");
  const santa = usePref("santa");
  const [reduce, setReduce] = useState(false);
  const [compact, setCompact] = useState(false);

  // The offer button shows its label for a few seconds, then tucks into a
  // round button (it opens again on hover) so it never sits over content.
  useEffect(() => {
    let peek = true;
    const f = () => setCompact(!peek || scrollY > 240);
    f();
    const t = window.setTimeout(() => { peek = false; f(); }, 7000);
    addEventListener("scroll", f, { passive: true });
    return () => { window.clearTimeout(t); removeEventListener("scroll", f); };
  }, []);

  useEffect(() => {
    const m = matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(m.matches);
    const f = () => setReduce(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.festive = season ? "on" : "off";
    document.documentElement.dataset.campaign = campaign ? "on" : "off";
  }, [ready, season, campaign]);

  // New Year's Day (and the two after it): a short fireworks show, once a visit.
  useEffect(() => {
    if (!ready || !season || !newYear || reduce) return;
    const ny = new Date();
    if (ny.getMonth() !== 0 || ny.getDate() > 3) return;
    try { if (sessionStorage.getItem("nuu-ny")) return; sessionStorage.setItem("nuu-ny", "1"); } catch {}
    const id = window.setTimeout(() => fireworksShow(8), 2500);
    return () => window.clearTimeout(id);
  }, [ready, season, newYear, reduce]);

  if (!ready) return null;

  return (
    <div data-festive-fx="" style={{ display: "contents" }}>
      {season && snow && <Snowfall />}
      {season && <NavGarland />}
      {season && santa && !reduce && (
        <>
          <Sleigh dropSanta />
          <SantaCompanion />
        </>
      )}
      {campaign && <CampaignPopup />}
      {(season || campaign) && (
        <div className="festive-dock" data-compact={compact ? "1" : "0"} role="group" aria-label="Festive extras">
          {campaign && (
            <button className="festive-dock-offer" onClick={() => openOffer("dock")}>
              <span aria-hidden="true">🎁</span>
              <span className="festive-dock-label">2027 Offer · 10% off</span>
            </button>
          )}
          {season && (
            <>
              <button className="festive-dock-toggle" aria-pressed={snow} onClick={() => setPref("snow", !snow)} title={snow ? "Stop the snow" : "Let it snow"} aria-label={snow ? "Stop the snow" : "Let it snow"}>
                ❄️
              </button>
              {!reduce && (
                <button className="festive-dock-toggle" aria-pressed={santa} onClick={() => setPref("santa", !santa)} title={santa ? "Hide Santa" : "Bring Santa back"} aria-label={santa ? "Hide Santa" : "Bring Santa back"}>
                  🎅
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
