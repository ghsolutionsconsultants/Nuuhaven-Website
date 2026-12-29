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
          AI agents, websites and branding, from Johannesburg.
        </h2>
        <div style={{ color: "var(--text-muted)", lineHeight: 1.85, fontSize: "1rem", display: "grid", gap: "1.1rem" }}>
          <p>
            Nuuhaven is a Johannesburg AI and digital studio. We build AI agents that do real work for South African
            businesses: a LinkedIn agent that posts in your voice every week, a social media agent that runs Instagram,
            Facebook and TikTok, a sales agent that answers every enquiry in seconds, a WhatsApp customer service agent,
            a marketing agent and an admin agent that clears the paperwork. We also design the websites and brands they
            run on, so your AI, your website and your brand work as one system.
          </p>
          <p>
            An Essential website starts at R{essential} and goes live in about a week. Professional websites add motion
            and interactive features; Enterprise and e-commerce websites add admin portals and online stores. We also
            design logos and brand identities, write company profiles for tenders and partnerships, and manage LinkedIn
            pages.
          </p>
          <p>
            <Link href="/#agents-live" style={link}>Watch our AI agents at work</Link>, explore <Link href="/ai" style={link}>AI agents and AI apps</Link>, see <Link href="/work" style={link}>our portfolio of 10 live client websites</Link>, price your project with
            the <Link href="/tools/estimator" style={link}>website cost calculator</Link>, or{" "}
            <Link href="/contact" style={link}>ask us for a quote</Link> and hear back within 24 hours.
          </p>
        </div>
      </div>
    </section>
  );
}
