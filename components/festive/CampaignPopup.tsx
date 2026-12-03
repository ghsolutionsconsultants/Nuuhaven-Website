"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CAMPAIGN, OFFER_EVENT, afterIntro, festivePrice, santaSay } from "@/lib/festive";
import { WEBSITE_FROM, group } from "@/lib/pricing";
import { getLenis } from "@/components/layout/LenisProvider";
import ChristmasTree from "./ChristmasTree";
import Countdown from "./Countdown";
import { burst } from "./burst";

const SEEN = "nuu-offer-seen";
const AUTO_PAGES = ["/", "/work", "/about", "/tools"];
const QUIET_DAYS = 3;

export default function CampaignPopup() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const claim = useRef<HTMLAnchorElement>(null);
  const before = useRef<Element | null>(null);

  const show = useCallback(() => {
    before.current = document.activeElement;
    setOpen(true);
    try { localStorage.setItem(SEEN, String(Date.now())); } catch {}
  }, []);

  const hide = useCallback(() => {
    setOpen(false);
    (before.current as HTMLElement | null)?.focus?.();
  }, []);

  // Opened on request (Santa, gifts, buttons)
  useEffect(() => {
    const f = () => show();
    addEventListener(OFFER_EVENT, f);
    return () => removeEventListener(OFFER_EVENT, f);
  }, [show]);

  // ...and once every few days on its own, on the browsing pages
  useEffect(() => {
    if (!AUTO_PAGES.includes(path)) return;
    try {
      const last = Number(localStorage.getItem(SEEN) ?? 0);
      if (Date.now() - last < QUIET_DAYS * 864e5) return;
    } catch {}
    // Never over an intro: wait until the opening animation is done, give the
    // visitor time with the first screen, then offer it once they've scrolled
    // past it.
    let timer = 0;
    let fired = false;
    let armed = false;
    const go = () => { if (fired) return; fired = true; removeEventListener("scroll", onScroll); show(); };
    const onScroll = () => { if (armed && scrollY > innerHeight * 1.2) go(); };
    const off = afterIntro(() => {
      timer = window.setTimeout(() => { armed = true; onScroll(); }, 9000);
      addEventListener("scroll", onScroll, { passive: true });
    });
    return () => { off(); window.clearTimeout(timer); removeEventListener("scroll", onScroll); };
  }, [path, show]);

  useEffect(() => {
    if (!open) return;
    const l = getLenis();
    l?.stop();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    addEventListener("keydown", key);
    window.setTimeout(() => claim.current?.focus(), 60);
    return () => {
      l?.start();
      document.body.style.overflow = prev;
      removeEventListener("keydown", key);
    };
  }, [open, hide]);

  if (!open) return null;

  const claimHref = `/contact?offer=${CAMPAIGN.id}`;

  return (
    <div className="offer-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) { hide(); santaSay("See you in 2027! The offer stays open until " + CAMPAIGN.endsLabel + "."); } }}>
      <div className="offer-modal" role="dialog" aria-modal="true" aria-labelledby="offer-title" data-lenis-prevent>
        <button className="offer-close" onClick={hide} aria-label="Close">✕</button>

        <div className="offer-art" aria-hidden="true">
          <div className="offer-year">2027</div>
          <ChristmasTree width="min(58%, 210px)" interactive={false} />
          <div className="offer-ribbon">Festive Season Special</div>
        </div>

        <div className="offer-body">
          <div className="offer-eyebrow">🎄 {CAMPAIGN.name} campaign</div>
          <h2 id="offer-title" className="offer-title">
            Start 2027 with a business that <em>looks established.</em>
          </h2>
          <p className="offer-lede">
            Opening your doors in the new year? Get your brand, website and documents done right, and we&apos;ll cover the first year online.
          </p>

          <ul className="offer-perks">
            {CAMPAIGN.perks.map((p) => (
              <li key={p.t}>
                <span className="offer-k">{p.k}</span>
                <span><strong>{p.t}</strong><small>{p.d}</small></span>
              </li>
            ))}
          </ul>

          <div className="offer-price">
            Websites from <s>R{group(WEBSITE_FROM)}</s> <b>R{group(festivePrice(WEBSITE_FROM))}</b>
          </div>

          <Countdown to={CAMPAIGN.ends} label="Offer ends in" tone="dark" compact />

          <div className="offer-ctas">
            <Link ref={claim} href={claimHref} className="offer-cta" onClick={(e) => { burst(e.clientX, e.clientY, "confetti", 60); hide(); }}>
              Claim my 10% off →
            </Link>
            <Link href={CAMPAIGN.href} className="offer-cta-2" onClick={hide}>See the full offer</Link>
          </div>
          <p className="offer-fine">
            New projects confirmed by {CAMPAIGN.endsLabel}. Free hosting and domain apply to website projects, for the first 12 months.
          </p>
        </div>
      </div>
    </div>
  );
}
