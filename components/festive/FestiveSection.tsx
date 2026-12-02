"use client";

import Link from "next/link";
import { CAMPAIGN, SEASON, festivePrice, useFestive, useNow } from "@/lib/festive";
import { WEBSITE_FROM, group } from "@/lib/pricing";
import dynamic from "next/dynamic";
import Countdown from "./Countdown";

const Tree3D = dynamic(() => import("./Tree3D"), { ssr: false, loading: () => <div className="tree3d tree3d--loading" /> });

/** Home page: the season's greeting and the 2027 New Business Owner offer. */
export default function FestiveSection() {
  const { ready, season, campaign } = useFestive();
  const now = useNow(60000);
  if (!ready || !campaign) return null;
  const beforeNewYear = now !== null && now < new Date(SEASON.newYear).getTime();

  return (
    <section className="festive-band" aria-labelledby="festive-home-title">
      <div className="festive-band-inner">
        <div className="festive-band-art">
          {season ? <Tree3D /> : <div className="festive-band-year" aria-hidden="true">2027</div>}
        </div>

        <div className="festive-band-copy">
          <div className="festive-eyebrow">{season ? "Season's greetings from Nuuhaven" : "Now open"} · {CAMPAIGN.name}</div>
          <h2 id="festive-home-title" className="festive-band-title">
            New year. New business. <span>The gifts are on us.</span>
          </h2>
          <p className="festive-band-lede">
            Starting or relaunching in 2027? Every product is <strong>10% off</strong>, and every new website comes with
            <strong> free hosting and a free domain for a year</strong>.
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
            {season && beforeNewYear && <Countdown to={SEASON.newYear} label="2027 arrives in" tone="dark" compact />}
          </div>

          <div className="festive-band-ctas">
            <Link href={`/contact?offer=${CAMPAIGN.id}`} className="festive-btn">Claim the festive offer →</Link>
            <Link href={CAMPAIGN.href} className="festive-btn-ghost">See prices &amp; details</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
