import Link from "next/link";

// Home page: AI solutions, Nuuhaven's lead service (AI agents first).
// Server-rendered so it is in the HTML without JavaScript.
const CARDS = [
  { n: "01", t: "AI Agents", flag: true, d: "Agents that answer customers on WhatsApp and your website, qualify leads, book appointments, draft quotes and handle admin, 24/7." },
  { n: "02", t: "AI Apps", d: "Web and mobile apps with AI built in: assistants, smart search, document reading and plain-English dashboards." },
  { n: "03", t: "AI Software & Automation", d: "AI added to the tools you already use, removing manual work from invoices, reports, CRM updates and more." },
];

export default function AISpotlight() {
  return (
    <section className="ai-spot" aria-labelledby="ai-spot-title">
      <div className="ai-wrap">
        <div className="ai-spot-head">
          <div>
            <div className="ai-eyebrow">New · AI Solutions</div>
            <h2 id="ai-spot-title" className="ai-h2">AI agents that work while <span>you run the business.</span></h2>
          </div>
          <p className="ai-lede">
            We design and build AI agents, AI apps and AI-powered software for South African businesses, built around how you work and connected to the tools you already use.
          </p>
        </div>
        <div className="ai-offer-grid">
          {CARDS.map((c) => (
            <article key={c.t} className={`ai-offer${c.flag ? " ai-offer--flagship" : ""}`}>
              <div className="ai-offer-top"><span className="ai-offer-n">{c.n}</span>{c.flag && <span className="ai-badge">Flagship</span>}</div>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </article>
          ))}
        </div>
        <div className="ai-ctas">
          <Link href="/ai" className="ai-btn">Explore AI solutions →</Link>
          <Link href="/contact?service=AI%20Agents" className="ai-btn-ghost">Book a free AI discovery call</Link>
        </div>
      </div>
    </section>
  );
}
