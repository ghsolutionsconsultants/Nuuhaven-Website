import Link from "next/link";
import AgentTheatre from "@/components/ai/AgentTheatre";
import { AGENTS, AGENTS_FROM, agentHref, rands } from "@/lib/agents";

// Home page centrepiece: AI agents working live, straight after the hero.
export default function AgentsLive() {
  return (
    <section className="ai-spot" id="agents-live" aria-labelledby="agents-live-title">
      <div className="ai-wrap">
        <div className="ai-spot-head">
          <div>
            <div className="ai-eyebrow">AI agents · live demos</div>
            <h2 id="agents-live-title" className="ai-h2">Your next hire <span>is an AI agent.</span></h2>
          </div>
          <p className="ai-lede">
            They post on your LinkedIn, run your social media, answer customers on WhatsApp, chase every lead and clear the admin, around the clock. Watch them work, then let us build yours.
          </p>
        </div>
        <AgentTheatre />
        <div className="agents-strip">
          {AGENTS.map((a) => <Link key={a.slug} href={agentHref(a)} className="ai-chip">{a.name}</Link>)}
          <Link href="/ai#pricing" className="agents-strip-all">AI agents from {rands(AGENTS_FROM)} a month · see pricing →</Link>
        </div>
      </div>
    </section>
  );
}
