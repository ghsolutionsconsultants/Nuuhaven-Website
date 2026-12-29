import Link from "next/link";
import { pageMeta, pageGraph, SITE, ORG_REF } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import AgentTheatre from "@/components/ai/AgentTheatre";
import AgentPricing from "@/components/ai/AgentPricing";
import { AGENTS, AGENTS_FROM, AI_PROCESS, AI_PRICE_FAQ, agentHref, rands } from "@/lib/agents";

// AI Solutions: Nuuhaven's lead service. AI agents are the flagship, with AI
// apps and AI software/automation alongside. Server-rendered, so every word is
// in the HTML for search engines and AI search tools.

const META = {
  path: "/ai",
  title: "AI Agents, AI Apps & Automation for SA Businesses | Nuuhaven",
  description: "Nuuhaven builds AI agents that answer customers, qualify leads, book appointments and handle admin, plus AI apps and automation for South African businesses.",
  shareTitle: "AI agents that work for your business, around the clock | Nuuhaven",
  shareDescription: "LinkedIn, social media, marketing, sales, customer service and admin AI agents for South African businesses. Watch them work. From R1,500 a month.",
  image: "ai",
  imageAlt: "Nuuhaven AI solutions: AI agents, AI apps and automation",
};
export const metadata = pageMeta(META);

const CALL = "/contact?service=AI%20Agents";

const OFFERINGS = [
  {
    k: "01", name: "AI Agents", flagship: true,
    line: "Digital team members that take action, not just answer.",
    body: "An AI agent talks to your customers, looks up what it needs in your systems and gets the job done: bookings, quotes, follow-ups and admin. It works on WhatsApp, your website, email and your internal tools, and hands over to a person whenever it should.",
    points: ["Works 24/7 in English and other languages", "Connected to your calendar, CRM, price list or stock", "Hands over to your team with the full conversation"],
  },
  {
    k: "02", name: "AI Apps",
    line: "Web and mobile apps with AI built in.",
    body: "Custom apps that make your business smarter to run and easier to buy from: assistants inside your app, smart search, document reading, and dashboards that turn your data into plain-English answers.",
    points: ["Customer and staff apps", "Chat assistants trained on your own content", "Dashboards and reports in plain English"],
  },
  {
    k: "03", name: "AI Software & Automation",
    line: "AI added to the tools you already use.",
    body: "We connect AI to your existing software and workflows to remove manual work: reading invoices and documents, updating your CRM, producing reports and moving information between systems automatically.",
    points: ["Invoice, document and form processing", "Automatic reports and summaries", "Integrations between the systems you use"],
  },
];

const USE_CASES = [
  ["Customer service agent", "Answers questions on WhatsApp and your website day and night, and passes complex cases to your team."],
  ["Sales and lead agent", "Replies to every enquiry within seconds, asks the right questions and books a call with you."],
  ["Booking agent", "Books, moves and confirms appointments for practices, salons, studios and consultants."],
  ["Quoting agent", "Prepares accurate quotes from your price list and sends them for your approval."],
  ["Admin agent", "Reads invoices and documents, captures the data and files it where it belongs."],
  ["Knowledge assistant", "Answers staff questions from your manuals, policies and product information."],
];

const INDUSTRIES = ["Medical and dental practices", "Law and accounting firms", "Property and estate agents", "Retail and online stores", "Transport and logistics", "Hospitality and events"];


const FAQ_BASE: [string, string][] = [
  ["What is an AI agent?", "An AI agent is software that understands requests in everyday language and then takes action, such as booking an appointment, preparing a quote or updating a record, using the tools and information you connect it to."],
  ["How is an AI agent different from a chatbot?", "A traditional chatbot follows a fixed script and can only answer the questions it was set up for. An AI agent understands what people mean, works with your real information and completes tasks, and it hands over to a person when it should."],
  ["Can an AI agent work on WhatsApp?", "Yes. We can connect agents to WhatsApp through the WhatsApp Business Platform, as well as to your website, email and internal tools."],
  ["Is my business and customer data safe?", "We design every agent to use only the information it needs, keep personal information secure and respect South Africa's POPIA requirements. We agree what the agent can and cannot access before it is built."],
  ["How long does it take?", "It depends on what the agent needs to do and which systems it connects to. We agree the scope and timeline upfront in the discovery call and start with a focused pilot, so you see results early."],
];

const FAQ: [string, string][] = [...FAQ_BASE, AI_PRICE_FAQ];

export default function AIPage() {
  const graph = pageGraph({
    name: META.title, description: META.description, image: META.image, path: "/ai", crumb: "AI Solutions",
    mainEntity: { "@id": `${SITE}/ai#service` },
    extra: [
      {
        "@type": "Service", "@id": `${SITE}/ai#service`, name: "AI agents, AI apps and AI automation",
        serviceType: "Artificial intelligence solutions", provider: ORG_REF, areaServed: { "@type": "Country", name: "South Africa" },
        description: META.description,
        hasOfferCatalog: { "@type": "OfferCatalog", name: "Nuuhaven AI solutions", itemListElement: OFFERINGS.map((o) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: o.name, description: o.body } })) },
      },
      { "@type": "FAQPage", "@id": `${SITE}/ai#faq`, mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  });

  return (
    <div className="ai-page">
      <JsonLd data={graph} />

      <section className="ai-hero">
        <div className="ai-wrap">
          <div className="ai-eyebrow">AI Solutions · AI agents, apps and automation</div>
          <h1 className="ai-h1">AI agents that work for your business, <span>around the clock.</span></h1>
          <p className="ai-lede">
            Nuuhaven designs and builds AI agents, AI apps and AI-powered software for South African businesses: agents that answer customers on WhatsApp and your website, qualify leads, book appointments, draft quotes and take repetitive admin off your team.
          </p>
          <div className="ai-ctas">
            <Link href={CALL} className="ai-btn">Book a free AI discovery call →</Link>
            <a href="#demo" className="ai-btn-ghost">Watch AI agents at work</a>
            <a href="#pricing" className="ai-btn-ghost">See pricing</a>
          </div>
        </div>
      </section>

      <section className="ai-section" id="demo">
        <div className="ai-wrap">
          <div className="ai-kicker">Live demos</div>
          <h2 className="ai-h2">Watch AI agents at work.</h2>
          <p className="ai-lede">Seven agents, seven real jobs. Pick one and watch it run from trigger to result, the way it would in your business.</p>
          <AgentTheatre />
        </div>
      </section>

      <section className="ai-section ai-section--alt" id="agents">
        <div className="ai-wrap">
          <div className="ai-kicker">The AI agents</div>
          <h2 className="ai-h2">Hire an AI agent for the job.</h2>
          <div className="agent-grid">
            {AGENTS.map((o) => (
              <Link key={o.slug} href={agentHref(o)} className="agent-card">
                <span className="agent-k">{o.short}</span><h3>{o.name}</h3><p>{o.tagline}</p><em>See it work →</em>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ai-section" id="pricing">
        <div className="ai-wrap">
          <div className="ai-kicker">Pricing</div>
          <h2 className="ai-h2">AI agents from {rands(AGENTS_FROM)} a month. <span>Two months free on annual.</span></h2>
          <p className="ai-lede">A full-time employee costs many times more, and an agent never takes leave. Every plan includes setup, connection to your tools, monitoring and monthly improvements.</p>
          <AgentPricing />
        </div>
      </section>

      <section className="ai-section ai-section--alt">
        <div className="ai-wrap">
          <div className="ai-kicker">What we build</div>
          <h2 className="ai-h2">Three ways to bring AI into your business.</h2>
          <div className="ai-offer-grid">
            {OFFERINGS.map((o) => (
              <article key={o.name} className={`ai-offer${o.flagship ? " ai-offer--flagship" : ""}`}>
                <div className="ai-offer-top"><span className="ai-offer-n">{o.k}</span>{o.flagship && <span className="ai-badge">Flagship</span>}</div>
                <h3>{o.name}</h3>
                <p className="ai-offer-line">{o.line}</p>
                <p>{o.body}</p>
                <ul>{o.points.map((p) => <li key={p}>{p}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ai-section" id="use-cases">
        <div className="ai-wrap">
          <div className="ai-kicker">AI agents in practice</div>
          <h2 className="ai-h2">Jobs an AI agent can take off your plate.</h2>
          <div className="ai-use-grid">
            {USE_CASES.map(([t, d]) => (
              <div key={t} className="ai-use"><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
          <div className="ai-industries">
            <span className="ai-industries-label">Built for</span>
            {INDUSTRIES.map((i) => <span key={i} className="ai-chip">{i}</span>)}
          </div>
        </div>
      </section>

      <section className="ai-section">
        <div className="ai-wrap">
          <div className="ai-kicker">How it works</div>
          <h2 className="ai-h2">From first call to an agent on your team.</h2>
          <ol className="ai-steps">
            {AI_PROCESS.map(([t, d], i) => (
              <li key={t}><span className="ai-step-n">0{i + 1}</span><b>{t}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ai-section ai-section--alt">
        <div className="ai-wrap ai-why">
          <div>
            <div className="ai-kicker">Why Nuuhaven</div>
            <h2 className="ai-h2">Strategy first. Then the technology.</h2>
          </div>
          <ul className="ai-why-list">
            <li><b>Business-led, not hype-led.</b> Our founder brings an advisory background from one of the Big 4, so every agent starts with a business case: time saved, customers won, costs cut.</li>
            <li><b>Built around how you work.</b> Agents and apps are designed for your processes, your systems and your customers, not off-the-shelf templates.</li>
            <li><b>Careful with data.</b> Agents only use what they need, and we agree access upfront with South Africa&apos;s POPIA requirements in mind.</li>
            <li><b>People stay in control.</b> Every agent knows when to hand over to your team, with the full conversation.</li>
            <li><b>One partner for the whole picture.</b> We also build websites, brands and documentation, so your AI, website and brand work together.</li>
          </ul>
        </div>
      </section>

      <section className="ai-section">
        <div className="ai-wrap ai-faq">
          <div className="ai-kicker">Questions</div>
          <h2 className="ai-h2">AI agents, explained.</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="ai-q"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      <section className="ai-cta-band">
        <div className="ai-wrap">
          <h2 className="ai-h2">Find out what an AI agent could do for your business.</h2>
          <p className="ai-lede">A free, no-obligation discovery call. We&apos;ll show you where AI will save the most time or win the most customers, and what it would cost.</p>
          <div className="ai-ctas">
            <Link href={CALL} className="ai-btn">Book a free AI discovery call →</Link>
            <a href="https://wa.me/27677179269" target="_blank" rel="noopener noreferrer" className="ai-btn-ghost">WhatsApp 067 717 9269</a>
          </div>
        </div>
      </section>
    </div>
  );
}
