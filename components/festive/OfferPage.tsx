"use client";

import { useState } from "react";
import Link from "next/link";
import { CAMPAIGN, festivePrice, useFestive } from "@/lib/festive";
import { PRODUCTS, WEBSITE_FROM, group, priceText, type Category } from "@/lib/pricing";
import Countdown from "./Countdown";

const CATS: { c: Category; t: string }[] = [
  { c: "Website", t: "Websites" },
  { c: "Brand", t: "Brand identity" },
  { c: "Documentation", t: "Company profiles & documents" },
  { c: "Marketing", t: "Marketing" },
  { c: "Support", t: "Support & advisory" },
];

const SITE = "https://nuuhaven.com";
const SHARE_TEXT = `Starting a business in 2027? Nuuhaven's 2027 New Business Owner offer: 10% off every product, plus free hosting and a free domain for a year. Ends ${CAMPAIGN.endsLabel}.`;

export default function OfferPage() {
  const { ready, campaign } = useFestive();
  const [copied, setCopied] = useState(false);
  const ended = ready && !campaign;
  const claim = `/contact?offer=${CAMPAIGN.id}`;
  const url = `${SITE}${CAMPAIGN.href}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  return (
    <div className="offer-page">
      {/* ── Hero ── */}
      <section className="festive-band festive-band--hero" aria-labelledby="offer-h1">
        <div className="festive-band-inner">
          <div className="festive-band-copy">
            <div className="festive-eyebrow">{CAMPAIGN.name} offer · ends {CAMPAIGN.endsLabel}</div>
            <h1 id="offer-h1" className="festive-band-title festive-band-title--xl">
              The {CAMPAIGN.name} offer. <span>10% off everything.</span>
            </h1>
            <p className="festive-band-lede">
              For businesses opening or relaunching in 2027: every Nuuhaven product is 10% off, and every new website comes with
              <strong> free hosting and a free domain for your first year</strong>. Websites start at R{group(WEBSITE_FROM)}, so with the 2027 discount that&apos;s
              <strong> R{group(festivePrice(WEBSITE_FROM))}</strong>.
            </p>
            {ended ? (
              <div className="offer-ended" role="status">
                This offer closed on {CAMPAIGN.endsLabel}. Our standard prices still start at R{group(WEBSITE_FROM)}, and we&apos;d love to hear about your project.
              </div>
            ) : (
              <Countdown to={CAMPAIGN.ends} label="Offer ends in" tone="dark" />
            )}
            <div className="festive-band-ctas">
              <Link href={ended ? "/contact" : claim} className="festive-btn">
                {ended ? "Start your project →" : "Claim my 10% off →"}
              </Link>
              <Link href="/tools/estimator" className="festive-btn-ghost">Estimate my project</Link>
            </div>
            <p className="offer-contact">
              Questions? WhatsApp <a href="https://wa.me/27677179269" target="_blank" rel="noopener noreferrer">067 717 9269</a> or email{" "}
              <a href="mailto:tshepang@nuuhaven.com?subject=2027%20New%20Business%20Owner%20offer">tshepang@nuuhaven.com</a>
            </p>
          </div>
          <div className="festive-band-art festive-band-art--hero">
            <div className="offer-card" aria-hidden="true">
              <div className="offer-card-year">2027</div>
              <div className="offer-card-label">Websites from</div>
              <div className="offer-card-price"><s>R{group(WEBSITE_FROM)}</s> R{group(festivePrice(WEBSITE_FROM))}</div>
              <ul className="offer-card-perks">
                {CAMPAIGN.perks.map((p) => (
                  <li key={p.t}><b>{p.k}</b> {p.t}</li>
                ))}
              </ul>
              <div className="offer-card-foot">Offer ends {CAMPAIGN.endsLabel}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Perks ── */}
      <section className="offer-section">
        <div className="offer-wrap">
          <div className="offer-kicker">What you get</div>
          <h2 className="offer-h2">What the offer includes.</h2>
          <div className="offer-perk-grid">
            {CAMPAIGN.perks.map((p, i) => (
              <article key={p.t} className="offer-perk-card">
                <div className="offer-perk-n">0{i + 1}</div>
                <div className="offer-perk-k">{p.k}</div>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="offer-section offer-section--alt">
        <div className="offer-wrap">
          <div className="offer-kicker">How it works</div>
          <h2 className="offer-h2">From idea to open for business.</h2>
          <ol className="offer-steps">
            <li><b>Pick what you need</b><span>Use the <Link href="/tools/estimator">cost estimator</Link> or the <Link href="/tools/solution-finder">solution finder</Link>. The 2027 price shows up as you build your scope.</span></li>
            <li><b>Claim the offer</b><span>Send us your enquiry through the <Link href={claim}>offer enquiry form</Link>. We reply within 24 hours with a fixed price, 10% off.</span></li>
            <li><b>Launch in 2027</b><span>We build it, you launch it. Hosting and your domain are on us for the first 12 months.</span></li>
          </ol>
        </div>
      </section>

      {/* ── Price list ── */}
      <section className="offer-section" id="prices">
        <div className="offer-wrap">
          <div className="offer-kicker">2027 price list</div>
          <h2 className="offer-h2">Every product, 10% off.</h2>
          <p className="offer-note">Indicative ranges in South African rand. Your final fixed price is confirmed after a short discovery call.</p>
          <div className="offer-table-wrap">
            <table className="offer-table">
              <thead>
                <tr><th scope="col">Product</th><th scope="col">Usual price</th><th scope="col">2027 offer price</th></tr>
              </thead>
              {CATS.map(({ c, t }) => (
                <tbody key={c}>
                  <tr className="offer-table-cat"><th colSpan={3} scope="colgroup">{t}</th></tr>
                  {PRODUCTS.filter((p) => p.category === c).map((p) => (
                    <tr key={p.id}>
                      <th scope="row"><span>{p.label}</span><small>{p.subLabel}</small></th>
                      <td className="offer-usual"><s>{priceText(p)}</s></td>
                      <td className="offer-festive">{priceText(p, festivePrice)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>

      {/* ── Share ── */}
      <section className="offer-section offer-section--alt">
        <div className="offer-wrap offer-share">
          <div>
            <div className="offer-kicker">Know someone starting a business?</div>
            <h2 className="offer-h2">Pass the gift on.</h2>
            <p className="offer-note">Share the offer with a friend who&apos;s opening their doors in 2027, or save the infographic for your status.</p>
            <div className="offer-share-btns">
              <a className="festive-btn" href={`https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`} target="_blank" rel="noopener noreferrer">Share on WhatsApp</a>
              <button className="festive-btn-ghost festive-btn-ghost--ink" onClick={copy}>{copied ? "Link copied ✓" : "Copy link"}</button>
              <a className="festive-btn-ghost festive-btn-ghost--ink" href="/images/campaign/nuuhaven-2027-offer.png" download>Download infographic</a>
            </div>
          </div>
          <a href="/images/campaign/nuuhaven-2027-offer.png" target="_blank" rel="noopener noreferrer" className="offer-infographic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/campaign/nuuhaven-2027-offer.jpg" alt={`${CAMPAIGN.name} offer infographic: 10% off every product, free hosting and a free domain for a year, ends ${CAMPAIGN.endsLabel}.`} loading="lazy" width={1080} height={1350} />
          </a>
        </div>
      </section>

      {/* ── Fine print ── */}
      <section className="offer-section">
        <div className="offer-wrap offer-fineprint">
          <h2 className="offer-h3">The fine print</h2>
          <ul>
            <li>The offer applies to new projects confirmed by {CAMPAIGN.endsLabel}.</li>
            <li>10% comes off the agreed fee on every product.</li>
            <li>Free hosting and a free domain apply to website projects and cover the first 12 months. Renewal after that is at standard rates, and we&apos;ll remind you well before.</li>
            <li>One offer per business. It can&apos;t be combined with other discounts.</li>
            <li>Questions about the offer: <a href="mailto:tshepang@nuuhaven.com">tshepang@nuuhaven.com</a> or WhatsApp <a href="https://wa.me/27677179269" target="_blank" rel="noopener noreferrer">067 717 9269</a>.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
