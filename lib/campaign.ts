// Campaign and season dates. Safe to import anywhere (server or client).

// ── 2027 New Business Owner campaign ─────────────────────────────────────────
// Change the dates here and every banner, pop-up, price and countdown follows.
export const CAMPAIGN = {
  id: "2027-new-business-owner",
  name: "2027 New Business Owner",
  short: "Festive Special",
  discount: 0.1,
  /** Offer closes at the end of this moment (SAST). */
  ends: "2027-01-31T23:59:59+02:00",
  endsLabel: "31 January 2027",
  href: "/offer",
  perks: [
    { k: "10%", t: "off every product", d: "Websites, brand identity, company profiles, marketing and retainers." },
    { k: "1 yr", t: "free hosting", d: "Fast, secure hosting for your new website, on us for 12 months." },
    { k: "1 yr", t: "free domain", d: "Your business name online — registered and paid for, for 12 months." },
  ],
} as const;

// ── Christmas & New Year decorations ─────────────────────────────────────────
// Snow, Santa, the tree and the lights switch themselves on and off by date.
export const SEASON = {
  start: "2026-12-01T00:00:00+02:00",
  end: "2027-01-10T23:59:59+02:00",
  newYear: "2027-01-01T00:00:00+02:00",
};

export const festivePrice = (n: number) => Math.round(n * (1 - CAMPAIGN.discount));
