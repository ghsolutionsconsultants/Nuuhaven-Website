import Link from "next/link";
import { product, group } from "@/lib/pricing";

// A plain summary of what Nuuhaven does, for new visitors and search engines
// alike (docs/SEO-PLAYBOOK.md, step 5): what we make, for whom, from what
// price, with descriptive links to the main pages. Server-rendered, so it is
// in the HTML without JavaScript.
const link = { color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: "0.2em" } as const;

export default function WhatWeDo() {
  const essential = group(product("essential").min);
  return (
    <section className="section" style={{ background: "var(--bg-primary)", borderTop: "1px solid rgba(var(--ink-rgb),0.06)" }} aria-labelledby="what-we-do">
      <div className="section-inner" style={{ maxWidth: 880 }}>
        <div className="accent-line">
          <span className="label-mono">What we do</span>
        </div>
        <h2 id="what-we-do" className="display-lg" style={{ marginBottom: "1.5rem", maxWidth: "20ch" }}>
          AI agents, website design and branding in Johannesburg.
        </h2>
        <div style={{ color: "var(--text-muted)", lineHeight: 1.85, fontSize: "1rem", display: "grid", gap: "1.1rem" }}>
          <p>
            Nuuhaven is a Johannesburg studio that designs and builds AI agents, AI apps, websites, brand identities,
            company profiles and marketing material for South African businesses. Our AI agents answer customers on
            WhatsApp and your website, qualify leads, book appointments and handle admin around the clock. Every website is designed from scratch, works on phones and
            is set up to be found in search.
          </p>
          <p>
            An Essential website starts at R{essential} and goes live in about a week. Professional websites add motion
            and interactive features; Enterprise and e-commerce websites add admin portals and online stores. We also
            design logos and brand identities, write company profiles for tenders and partnerships, and manage LinkedIn
            pages.
          </p>
          <p>
            Explore our <Link href="/ai" style={link}>AI agents and AI apps</Link>, see <Link href="/work" style={link}>our portfolio of 10 live client websites</Link>, price your project with
            the <Link href="/tools/estimator" style={link}>website cost calculator</Link>, or{" "}
            <Link href="/contact" style={link}>ask us for a quote</Link> and hear back within 24 hours.
          </p>
        </div>
      </div>
    </section>
  );
}
