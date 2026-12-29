"use client";

import Link from "next/link";
import { useState } from "react";
import { AGENTS, ANNUAL_MONTHS, BUNDLE, MIN_TERM_MONTHS, agentContactHref, agentHref, annual, rands, type Agent } from "@/lib/agents";

// AI agent pricing: monthly or annual (pay 10 months, get 12, no setup fee).
// Shows every agent, or just one (`only`) on an agent's own page.
export default function AgentPricing({ only }: { only?: string }) {
  const [yearly, setYearly] = useState(true);
  const list = only ? AGENTS.filter((a) => a.slug === only) : AGENTS;
  return (
    <div className="pr">
      <div className="pr-switch" role="radiogroup" aria-label="Billing">
        <button role="radio" aria-checked={!yearly} className={!yearly ? "is-on" : ""} onClick={() => setYearly(false)} data-no-water="">Monthly</button>
        <button role="radio" aria-checked={yearly} className={yearly ? "is-on" : ""} onClick={() => setYearly(true)} data-no-water="">Annual <em>2 months free</em></button>
      </div>
      <div className={`pr-grid${only ? " pr-grid--one" : ""}`}>
        {list.map((a) => <Card key={a.slug} a={a} yearly={yearly} link={!only} />)}
        <div className="pr-card pr-card--bundle">
          <span className="agent-k">Best value</span>
          <h3>{BUNDLE.name}</h3>
          <p className="pr-tag">Any {BUNDLE.agents} agents working together.</p>
          <div className="pr-price">
            {yearly ? <><b>{rands(BUNDLE.annual)}</b><span>/year</span></> : <><b>{rands(BUNDLE.monthly)}</b><span>/month</span></>}
          </div>
          <p className="pr-note">{yearly ? `Works out to ${rands(BUNDLE.annual / 12)} a month · no setup fees` : `Save on three separate plans · setup fees halved`}</p>
          <ul><li>Pick any three: sales outreach, LinkedIn, social media, marketing, sales, customer service or admin</li><li>One onboarding, one monthly review</li><li>Agents share what they learn about your business</li></ul>
          <Link href="/contact?service=AI%20Agents" className="ai-btn">Build my AI team →</Link>
        </div>
      </div>
      <p className="pr-small">
        Prices in rand. Monthly plans have a {MIN_TERM_MONTHS}-month minimum, then run month to month. Annual plans are paid upfront: {ANNUAL_MONTHS} months for 12, with no setup fee.
        WhatsApp message fees from Meta and any ad spend are billed at cost. Need something custom? AI apps and automation are quoted after a free discovery call.
      </p>
    </div>
  );
}

function Card({ a, yearly, link }: { a: Agent; yearly: boolean; link: boolean }) {
  return (
    <div className="pr-card">
      <span className="agent-k">{a.short}</span>
      <h3>{link ? <Link href={agentHref(a)}>{a.name}</Link> : a.name}</h3>
      <p className="pr-tag">{a.tagline}</p>
      <div className="pr-price">
        {yearly ? <><b>{rands(annual(a))}</b><span>/year</span></> : <><b>{rands(a.monthly)}</b><span>/month</span></>}
      </div>
      <p className="pr-note">{yearly ? `Works out to ${rands(annual(a) / 12)} a month · no setup fee` : `+ ${rands(a.setup)} once-off setup`}</p>
      <ul>{a.includes.map((i) => <li key={i}>{i}</li>)}</ul>
      <Link href={agentContactHref(a)} className="ai-btn-ghost">Get the {a.name}</Link>
    </div>
  );
}
