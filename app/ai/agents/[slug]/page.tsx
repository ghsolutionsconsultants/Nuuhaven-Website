import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta, pageGraph, SITE, ORG_REF } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import AgentTheatre from "@/components/ai/AgentTheatre";
import { AGENTS, AI_PRICE_FAQ, AI_PROCESS, agentBySlug, agentContactHref, agentHref, agentSeo } from "@/lib/agents";

export const dynamicParams = false;
export function generateStaticParams() {
  return AGENTS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = agentBySlug((await params).slug);
  if (!a) return {};
  const s = agentSeo(a);
  return pageMeta({ path: agentHref(a), title: s.title, description: s.description, shareTitle: `${a.name}: ${a.tagline}`, image: "home", imageAlt: `Nuuhaven ${a.name}` });
}

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const a = agentBySlug((await params).slug);
  if (!a) notFound();
  const s = agentSeo(a);
  const faq = [...a.faq, AI_PRICE_FAQ];
  const others = AGENTS.filter((x) => x.slug !== a.slug);
  const url = `${SITE}${agentHref(a)}`;
  const graph = pageGraph({
    name: s.title, description: s.description, image: "home", path: agentHref(a), crumb: a.name, parents: [["AI Solutions", "/ai"]],
    mainEntity: { "@id": `${url}#service` },
    extra: [
      { "@type": "Service", "@id": `${url}#service`, name: `AI ${a.name}`, serviceType: "AI agent", description: a.summary, provider: ORG_REF, areaServed: { "@type": "Country", name: "South Africa" } },
      { "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map(([q, ans]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: ans } })) },
    ],
  });

  return (
    <div className="ai-page">
      <JsonLd data={graph} />
      <section className="ai-hero ai-hero--agent">
        <div className="ai-wrap">
          <nav className="ai-crumbs" aria-label="Breadcrumb"><Link href="/ai">AI Solutions</Link><span>/</span><span>{a.name}</span></nav>
          <div className="ai-eyebrow">AI agent · {a.name}</div>
          <h1 className="ai-h1">{a.tagline}</h1>
          <p className="ai-lede">{a.summary}</p>
          <div className="ai-ctas">
            <Link href={agentContactHref(a)} className="ai-btn">Get the {a.name} →</Link>
            <a href="#demo" className="ai-btn-ghost">Watch it work</a>
          </div>
        </div>
      </section>

      <section className="ai-section" id="demo">
        <div className="ai-wrap">
          <div className="ai-kicker">Live demo</div>
          <h2 className="ai-h2">Watch the {a.name} at work.</h2>
          <AgentTheatre initial={a.slug} autoAdvance={false} />
        </div>
      </section>

      <section className="ai-section ai-section--alt">
        <div className="ai-wrap">
          <div className="agent-cols">
            <div className="agent-box"><h3>What it does</h3><ul>{a.jobs.map((j) => <li key={j}>{j}</li>)}</ul></div>
            <div className="agent-box"><h3>Connects to</h3><ul>{a.connects.map((j) => <li key={j}>{j}</li>)}</ul></div>
            <div className="agent-box"><h3>Built for</h3><ul>{a.forWho.map((j) => <li key={j}>{j}</li>)}</ul></div>
          </div>
        </div>
      </section>

      <section className="ai-section">
        <div className="ai-wrap">
          <div className="ai-kicker">How we set it up</div>
          <h2 className="ai-h2">Live in weeks, not months.</h2>
          <ol className="ai-steps">
            {AI_PROCESS.map(([t, d], i) => <li key={t}><span className="ai-step-n">0{i + 1}</span><b>{t}</b><span>{d}</span></li>)}
          </ol>
        </div>
      </section>

      <section className="ai-section ai-section--alt">
        <div className="ai-wrap ai-faq">
          <div className="ai-kicker">Questions</div>
          <h2 className="ai-h2">{a.name}, explained.</h2>
          {faq.map(([q, ans]) => <details key={q} className="ai-q"><summary>{q}</summary><p>{ans}</p></details>)}
        </div>
      </section>

      <section className="ai-section">
        <div className="ai-wrap">
          <div className="ai-kicker">More AI agents</div>
          <h2 className="ai-h2">Build your AI team.</h2>
          <div className="agent-grid">
            {others.map((o) => (
              <Link key={o.slug} href={agentHref(o)} className="agent-card">
                <span className="agent-k">{o.short}</span><h3>{o.name}</h3><p>{o.tagline}</p><em>See it work →</em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ai-cta-band">
        <div className="ai-wrap">
          <h2 className="ai-h2">Put the {a.name} to work in your business.</h2>
          <p className="ai-lede">A free, no-obligation AI discovery call. We map the job, show you the agent working on your own examples and give you a fixed price. Need a website for it to live on? <Link href="/work" style={{ color: "var(--accent)" }}>We build those too</Link>.</p>
          <div className="ai-ctas">
            <Link href={agentContactHref(a)} className="ai-btn">Book a free AI discovery call →</Link>
            <a href="https://wa.me/27677179269" target="_blank" rel="noopener noreferrer" className="ai-btn-ghost">WhatsApp 067 717 9269</a>
          </div>
        </div>
      </section>
    </div>
  );
}
