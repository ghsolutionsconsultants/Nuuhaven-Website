"use client";

import Link from "next/link";
import { CAMPAIGN, festivePrice, useFestive } from "@/lib/festive";
import { WEBSITE_FROM, group } from "@/lib/pricing";
import Countdown from "./Countdown";

/** Home page: the 2027 New Business Owner offer, in the Nuuhaven brand. */
export default function FestiveSection() {
  const { ready, season, campaign } = useFestive();
  if (!ready || !campaign) return null;

  return (
    <section className="festive-band" aria-labelledby="festive-home-title">
      <div className="festive-band-inner">
        <div className="festive-band-art" aria-hidden="true">
          <div className="glass-year">
            <span className="glass-year-orb glass-year-orb--1" /><span className="glass-year-orb glass-year-orb--2" /><span className="glass-year-orb glass-year-orb--3" />
            <div className="festive-band-year">2027</div>
            <div className="festive-band-hint">{season ? "Season's greetings from Nuuhaven" : "New Business Owner offer"} · until {CAMPAIGN.endsLabel}</div>
          </div>
        </div>

        <div className="festive-band-copy">
          <div className="festive-eyebrow">{season ? `Season's greetings · ${CAMPAIGN.name} offer` : `${CAMPAIGN.name} offer`}</div>
          <h2 id="festive-home-title" className="festive-band-title">
            New year. New business. <span>Launch it properly.</span>
          </h2>
          <p className="festive-band-lede">
            Starting or relaunching in 2027? Every Nuuhaven product is <strong>10% off</strong>, and every new website comes with
            <strong> free hosting and a free domain for 12 months</strong>.
          </p>

          <div className="festive-perks">
            {CAMPAIGN.perks.map((p) => (
              <div key={p.t} className="festive-perk">
                <div className="festive-perk-k">{p.k}</div>
                <div className="festive-perk-t">{p.t}</div>
                <div className="festive-perk-d">{p.d}</div>
              </div>
            ))}
          </div>

          <div className="festive-band-meta">
            <div className="festive-band-price">
              <span>Websites from</span>
              <s>R{group(WEBSITE_FROM)}</s>
              <b>R{group(festivePrice(WEBSITE_FROM))}</b>
            </div>
            <Countdown to={CAMPAIGN.ends} label={`Offer ends ${CAMPAIGN.endsLabel}`} tone="dark" compact />
          </div>

          <div className="festive-band-ctas">
            <Link href={`/contact?offer=${CAMPAIGN.id}`} className="festive-btn">Claim the 2027 offer →</Link>
            <Link href={CAMPAIGN.href} className="festive-btn-ghost">See prices &amp; details</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
