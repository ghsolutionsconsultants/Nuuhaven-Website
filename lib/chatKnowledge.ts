// Knowledge base for the site assistant (components/chat).
//
// Rule: every answer restates something the site already says. Never add a
// price, client, number or claim that is not on a page. When the site has no
// answer, the assistant hands the visitor to Tshepang instead of guessing.
//
// Prices, products, AI agents and the campaign are generated from the same
// files the pages read (lib/pricing.ts, lib/agents.ts, lib/campaign.ts), so a
// price change there reaches the assistant too. Only the search terms and the
// general topics below are written by hand.
//
// Keywords: a plain string scores 1, "*term" scores 3 (a strong signal on its
// own), "**term" scores 5 (wins over a topic it overlaps). Multi-word strings
// match as phrases.

import { PRODUCTS, priceText, WEBSITE_FROM, type Product } from "@/lib/pricing";
import { AGENTS, AGENTS_FROM, BUNDLE, MIN_TERM_MONTHS, AI_PROCESS, ABOUT_NUUHAVEN, rands, agentHref, agentContactHref } from "@/lib/agents";
import { CAMPAIGN } from "@/lib/campaign";

export const CONTACT = {
  email: "tshepang@nuuhaven.com",
  /** wa.me format: country code, no '+', no spaces. Shown on the site as 067 717 9269. */
  whatsapp: "27677179269",
  whatsappLabel: "067 717 9269",
};

export type ChatLink = { label: string; to?: string; href?: string };
export type Entry = {
  id: string;
  title: string;
  keywords: string[];
  text: string[];
  bullets?: string[];
  links?: ChatLink[];
  chips?: string[];
  handoff?: boolean;
  /** Only matches short messages (greetings, thanks). */
  maxTokens?: number;
  /** The page this entry is about, so the assistant can offer it first there. */
  path?: string;
  /** The answer quotes prices, so it beats the general price list for a
   *  question like "how much is a logo". */
  priced?: boolean;
};

const L = (label: string, to: string): ChatLink => ({ label, to });
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];

const campaignOn = () => Date.now() < new Date(CAMPAIGN.ends).getTime();
const campaignLine = () =>
  campaignOn()
    ? [`Starting a business in 2027? Until ${CAMPAIGN.endsLabel}, the ${CAMPAIGN.name} offer gives 10% off every product, plus a free year of hosting and a free domain for your new website.`]
    : [];

const byCat = (c: Product["category"]) => PRODUCTS.filter((p) => p.category === c);
const priceList = (ps: Product[]) => ps.map((p) => `${p.label}: ${priceText(p)}`);

export const STARTERS = [
  "What does an AI agent cost?",
  "How much is a website?",
  "What can an AI agent do for my business?",
  "Can I WhatsApp you?",
  "Show me your work",
  "Book a free AI discovery call",
];

export const GREETING =
  "Hi, I'm the Nuuhaven assistant. Ask me about our AI agents, websites, branding, prices or how to get started. Anything I can't answer goes straight to Tshepang.";

export const FALLBACK: Entry = {
  id: "__fallback",
  title: "Ask Tshepang",
  keywords: [],
  text: [
    "I don't have an answer to that on our website, and I'd rather not guess.",
    "Tshepang can answer it directly. Pick how you'd like to reach him, or try one of these.",
  ],
  handoff: true,
  chips: ["What does an AI agent cost?", "How much is a website?", "Book a free AI discovery call"],
};

// ── General topics ──────────────────────────────────────────────────────────
const TOPICS: Entry[] = [
  {
    id: "greeting",
    title: "Hello",
    keywords: ["*hello", "*hi", "*hey", "*howzit", "*sawubona", "*dumela", "*morning", "*afternoon", "*evening", "good day"],
    maxTokens: 3,
    text: ["Hi. What would you like to know?"],
    chips: ["What can an AI agent do for my business?", "How much is a website?", "Who is Nuuhaven?"],
  },
  {
    id: "thanks",
    title: "Thanks",
    keywords: ["*thank", "*thanks", "*cheers", "*bye", "*goodbye", "*ngiyabonga", "*dankie", "great", "perfect", "helpful"],
    maxTokens: 4,
    text: ["You're welcome. When you're ready, Tshepang is one message away."],
    handoff: true,
  },
  {
    id: "about",
    title: "About Nuuhaven",
    keywords: ["*who are you", "*who is nuuhaven", "*who is tshepang", "*founder", "*owner", "*who runs", "*about nuuhaven", "*about you", "*what is nuuhaven", "*what do you do", "company", "agency", "studio", "background", "nuuhaven"],
    text: [
      ABOUT_NUUHAVEN,
      "Nuuhaven was founded by Tshepang Ramatsoma, Founder & MD, who brings Big 4 financial advisory thinking and investment management rigour to every project.",
    ],
    links: [L("About Nuuhaven", "/about"), L("Our work", "/work")],
    chips: ["What can an AI agent do for my business?", "Show me your work", "Where are you based?"],
  },
  {
    id: "services",
    title: "What we do",
    keywords: ["*services", "*service", "*offer", "*offering", "*what do you do", "*what can you do", "help with", "solutions", "provide", "do you do", "products"],
    text: ["Nuuhaven builds:"],
    bullets: [
      "AI agents that do real work: sales outreach, LinkedIn, social media, marketing, sales and leads, customer service, and admin and documents",
      "AI apps and AI software and automation",
      `Custom websites, from ${rands(WEBSITE_FROM)}, and online stores`,
      "Brand identity, company profiles, proposals and marketing assets",
      "LinkedIn page management, retainers and strategic advisory",
    ],
    links: [L("AI Solutions", "/ai"), L("Get a proposal", "/contact")],
    chips: ["What does an AI agent cost?", "How much is a website?", "Brand identity prices"],
  },
  {
    id: "ai",
    title: "AI agents",
    keywords: ["*ai", "*agent", "*agents", "*ai agent", "*ai agents", "*automation", "*automate", "artificial intelligence", "chatgpt", "bot", "chatbot", "ai apps", "ai software", "what can an ai agent do"],
    text: [
      "An AI agent is software that understands requests in everyday language and then takes action, such as booking an appointment, preparing a quote or updating a record, using the tools and information you connect it to. It hands over to a person when it should.",
      `We build ${NUMBER_WORDS[AGENTS.length] || AGENTS.length} agents:`,
    ],
    bullets: AGENTS.map((a) => `${a.name}: ${a.tagline}`),
    links: [L("See the agents at work", "/ai")],
    chips: ["What does an AI agent cost?", "How does an AI project work?", ...AGENTS.slice(0, 2).map((a) => a.name)],
  },
  {
    id: "ai-price", priced: true,
    title: "AI agent pricing",
    keywords: ["**ai price", "**agent price", "**ai agent price", "**price of an agent", "**ai team", "**bundle", "monthly", "subscription", "setup fee", "annual"],
    text: [
      `AI agents start at ${rands(AGENTS_FROM)} a month plus a once-off setup fee, on a ${MIN_TERM_MONTHS}-month minimum. Pay annually and you get two months free and no setup fee.`,
      `Three agents together (the ${BUNDLE.name}) are ${rands(BUNDLE.monthly)} a month. Custom AI apps and automation are quoted after a free discovery call. WhatsApp message fees from Meta and any ad spend are billed at cost.`,
    ],
    bullets: AGENTS.map((a) => `${a.name}: ${rands(a.monthly)}/month + ${rands(a.setup)} setup`),
    links: [L("AI Solutions", "/ai"), L("Book a free AI discovery call", "/contact?service=AI%20Agents")],
    handoff: true,
  },
  {
    id: "pricing",
    title: "Prices",
    keywords: ["**price", "*rate", "*budget", "*how much", "*rands", "expensive", "affordable", "cheap", "pay", "payment", "deposit", "package", "packages"],
    text: [
      `Websites start at ${rands(WEBSITE_FROM)} and AI agents at ${rands(AGENTS_FROM)} a month. We agree scope, timeline and a fixed price upfront: no hour-counting and no surprises.`,
      ...campaignLine(),
    ],
    bullets: [...priceList(PRODUCTS.filter((p) => ["essential", "multi", "enterprise", "ecommerce"].includes(p.id))), `AI agents: from ${rands(AGENTS_FROM)}/month`],
    links: [L("Estimate your project", "/tools/estimator"), L("Get a proposal", "/contact")],
    chips: ["What does an AI agent cost?", "Brand identity prices", "Company profile prices", "What's included in a website?"],
  },
  {
    id: "offer",
    title: `${CAMPAIGN.name} offer`,
    keywords: ["*offer", "*special", "*discount", "*promotion", "*promo", "*deal", "*sale", "*2027", "*new business", "*free hosting", "*free domain", "festive", "christmas", "january"],
    text: campaignOn()
      ? [
          `Starting a business in 2027? Until ${CAMPAIGN.endsLabel}, the ${CAMPAIGN.name} offer includes:`,
        ]
      : ["The 2027 New Business Owner offer has ended. Ask Tshepang about current pricing."],
    bullets: campaignOn() ? CAMPAIGN.perks.map((p) => `${p.k} ${p.t}: ${p.d}`) : undefined,
    links: campaignOn() ? [L("See the offer", CAMPAIGN.href)] : undefined,
    handoff: !campaignOn(),
  },
  {
    id: "contact",
    title: "Get in touch",
    keywords: ["*contact", "*touch", "*email", "*reach", "*talk", "*speak", "*call", "*phone", "*whatsapp", "*human", "*person", "*someone", "*tshepang", "number", "enquiry", "enquire", "inquiry", "message", "quote", "proposal", "**get a proposal"],
    text: [
      `You can WhatsApp us on ${CONTACT.whatsappLabel} or email ${CONTACT.email}. Every enquiry gets a personal response within one business day, and Tshepang reviews it himself: no templates, no assistants.`,
      "Or fill in the contact form and get a clear proposal within 24 hours.",
    ],
    handoff: true,
    chips: ["What happens after I get in touch?", "Book a free AI discovery call"],
  },
  {
    id: "discovery",
    title: "Free AI discovery call",
    keywords: ["*discovery", "*book", "*booking", "*meeting", "*appointment", "*consultation", "*free call", "schedule", "demo", "session", "meet"],
    text: [
      "In a free AI discovery call we look at how your business runs and find the jobs where an agent will save the most time or win the most customers.",
      "For websites and branding, it's a focused 30-minute call to understand your goals and define the exact scope.",
    ],
    links: [L("Book a free AI discovery call", "/contact?service=AI%20Agents")],
    handoff: true,
  },
  {
    id: "process",
    title: "What happens next",
    keywords: ["**what happens after", "*next", "*process", "*steps", "*how does it work", "*how do you work", "*get started", "*start", "*timeline", "onboarding", "after i get in touch", "how long"],
    text: ["After you get in touch:"],
    bullets: [
      "Tell us about your business: more context means a more relevant response.",
      "Within 24 hours, Tshepang personally reviews your enquiry.",
      "A focused 30-minute call to understand your goals and define the exact scope.",
      "A fixed price, a defined timeline and a clear list of deliverables. No surprises.",
    ],
    links: [L("Contact us", "/contact")],
    chips: ["How does an AI project work?", "How long does a website take?"],
  },
  {
    id: "ai-process",
    title: "How an AI project works",
    keywords: ["*ai project", "*how does an ai project work", "*pilot", "ai process", "ai timeline", "how long does an agent take", "implementation"],
    text: ["Every AI project runs the same way:"],
    bullets: AI_PROCESS.map(([t, d]) => `${t}: ${d}`),
    links: [L("AI Solutions", "/ai")],
    chips: ["What does an AI agent cost?", "Is my data safe?"],
  },
  {
    id: "website", priced: true,
    title: "Websites",
    keywords: ["*website", "*websites", "*site", "*web design", "*web developer", "*webpage", "*redesign", "landing page", "hosting", "domain", "what's included in a website"],
    text: [`Custom websites start at ${rands(WEBSITE_FROM)}:`],
    bullets: priceList(byCat("Website")).map((t, i) => `${t} (${byCat("Website")[i].subLabel})`),
    links: [L("See our work", "/work"), L("Estimate your project", "/tools/estimator")],
    chips: ["How long does a website take?", "Do you build online stores?", ...campaignOn() ? ["Tell me about the 2027 offer"] : []],
  },
  {
    id: "website-time",
    title: "How long a website takes",
    keywords: ["*how long does a website take", "*how long", "*turnaround", "*weeks", "*deadline", "quickly", "fast", "urgent"],
    text: ["Timelines depend on the pack:"],
    bullets: byCat("Website").slice(0, 4).map((p) => `${p.label}: about ${p.durationWeeks} week${p.durationWeeks > 1 ? "s" : ""}`),
    links: [L("Get a proposal", "/contact")],
  },
  {
    id: "brand", priced: true,
    title: "Branding",
    keywords: ["*brand", "*branding", "*logo", "*identity", "*brand identity", "*rebrand", "colours", "typography", "guidelines", "brand identity prices"],
    text: ["Brand work:"],
    bullets: priceList(byCat("Brand")).map((t, i) => `${t} (${byCat("Brand")[i].subLabel})`),
    links: [L("Get a proposal", "/contact?service=Brand%20Development")],
  },
  {
    id: "docs", priced: true,
    title: "Company profiles and documents",
    keywords: ["*company profile", "*profile", "*proposal writing", "*documents", "*presentation", "*templates", "tender", "company profile prices"],
    text: ["Company profiles and business documents:"],
    bullets: priceList(byCat("Documentation")).map((t, i) => `${t} (${byCat("Documentation")[i].subLabel})`),
    links: [L("Get a proposal", "/contact?service=Company%20Profile")],
  },
  {
    id: "marketing", priced: true,
    title: "Marketing and LinkedIn",
    keywords: ["*marketing", "*linkedin page", "*linkedin management", "*social media management", "*banners", "*collateral", "*flyers", "content"],
    text: ["Marketing services:"],
    bullets: [...priceList(byCat("Marketing")), "AI agents for LinkedIn, social media and marketing are also available (see AI agents)"],
    links: [L("Get a proposal", "/contact")],
    chips: ["LinkedIn Agent", "Social Media Agent"],
  },
  {
    id: "support", priced: true,
    title: "Retainers and advisory",
    keywords: ["*retainer", "*maintenance", "*updates", "*advisory", "*strategy", "*consulting", "*strategic", "ongoing support", "monthly support"],
    text: ["Ongoing support and strategy:"],
    bullets: priceList(byCat("Support")).map((t, i) => `${t} (${byCat("Support")[i].subLabel})`),
    links: [L("Get a proposal", "/contact?service=Strategic%20Advisory")],
  },
  {
    id: "work",
    title: "Our work",
    keywords: ["*work", "*portfolio", "*examples", "*clients", "*client", "*case study", "*case studies", "*projects", "*references", "past work", "show me", "testimonials", "reviews"],
    text: [
      "You can see 10 live client projects on our site, including Zante Beauty, Lona Premium Shuttles, Dr Nontu Medical Practice, Hlophe Outdoor Media, Outdoor Movie Nights and 45one.",
    ],
    links: [L("See our work", "/work")],
    chips: ["How much is a website?", "Get a proposal"],
  },
  {
    id: "location",
    title: "Where we are",
    keywords: ["*where are you", "*where is nuuhaven", "*based", "*location", "*johannesburg", "*joburg", "*gauteng", "*pretoria", "*cape town", "*durban", "*south africa", "*country", "international", "overseas", "remote", "office"],
    text: ["Nuuhaven is a Johannesburg studio serving businesses across South Africa, and available worldwide. Work is done remotely, so it doesn't matter where you are."],
    handoff: true,
  },
  {
    id: "data",
    title: "Data and POPIA",
    keywords: ["*popia", "*privacy", "*data", "*safe", "*secure", "*security", "*confidential", "gdpr", "customer data"],
    text: [
      "We design every agent to use only the information it needs, keep personal information secure and respect South Africa's POPIA requirements. We agree what the agent can and cannot access before it is built.",
    ],
    links: [L("AI Solutions", "/ai")],
  },
  {
    id: "whatsapp-ai",
    title: "AI on WhatsApp",
    keywords: ["*whatsapp agent", "*whatsapp bot", "*whatsapp ai", "*whatsapp business", "*whatsapp automation", "**existing whatsapp number", "**customers on whatsapp", "**whatsapp customers", "**answering customers", "**reply to customers"],
    text: [
      "Yes. We can connect agents to WhatsApp through the WhatsApp Business Platform, as well as to your website, email and internal tools. It can usually work on your existing number by moving it to the WhatsApp Business Platform; we take you through the options in the discovery call.",
    ],
    links: [L("Customer Service Agent", "/ai/agents/customer-service-agent")],
    chips: ["What does an AI agent cost?"],
  },
  {
    id: "chatbot-vs-agent",
    title: "Chatbot or AI agent",
    keywords: ["*difference between a chatbot", "*chatbot vs", "*different from a chatbot", "*is this an ai agent", "*are you a bot", "*are you human", "*are you real", "*is this a bot", "*this assistant"],
    text: [
      "I'm a simple website assistant: I answer from Nuuhaven's own website and pass everything else to Tshepang.",
      "An AI agent goes further. It understands what people mean, works with your real information and completes tasks, such as booking appointments or updating records, and hands over to a person when it should.",
    ],
    links: [L("Customer Service Agent", "/ai/agents/customer-service-agent")],
    handoff: true,
  },
  {
    id: "tools",
    title: "Free tools",
    keywords: ["*tools", "*free tools", "*estimator", "*calculator", "*assessment", "*brand score", "*quiz", "*audit", "solution finder"],
    text: ["Four free tools for South African businesses, no signup: score your brand presence, audit first impressions, find your package and price your website."],
    links: [L("Free tools", "/tools"), L("Cost estimator", "/tools/estimator")],
  },
  {
    id: "freelancer",
    title: "Work with us",
    keywords: ["**looking for work", "**join your team", "**work with you as", "*freelance", "*freelancer", "*job", "*jobs", "*hiring", "*vacancy", "*career", "*careers", "*join", "*apply", "*designer", "*developer", "internship", "work for you"],
    text: ["We work with designers, developers, writers and marketers who deliver premium work, on a project-by-project basis."],
    links: [L("Join the freelancer network", "/freelancer")],
  },
  {
    id: "insights",
    title: "Insights",
    keywords: ["*insights", "*blog", "*articles", "*article", "*news", "reading", "tips"],
    text: ["Our Insights section has articles for South African business owners."],
    links: [L("Insights", "/insights")],
  },
];

// ── Generated: one entry per AI agent ───────────────────────────────────────
const AGENT_TERMS: Record<string, string[]> = {
  "sales-outreach-agent": ["*cold email", "*cold emails", "*cold emailing", "*outreach", "*prospecting", "*prospects", "*new clients", "*find clients", "*find customers", "*lead generation", "*pipeline"],
  "linkedin-agent": ["*linkedin", "*linkedin posts", "*linkedin content", "carousel"],
  "social-media-agent": ["*social media", "*instagram", "*facebook", "*tiktok", "*posts", "*socials"],
  "marketing-agent": ["*marketing agent", "*campaigns", "*email marketing", "*newsletter", "ads", "google ads"],
  "sales-agent": ["*sales", "*leads", "*lead", "*crm", "*follow up", "*follow-ups", "*enquiries", "*inbound"],
  "customer-service-agent": ["*customer service", "*customer support", "*support agent", "*bookings", "*appointments", "*reminders", "*faq bot", "answer customers", "answering customers", "website chat"],
  "admin-agent": ["*admin", "*invoices", "*paperwork", "*data capture", "*documents agent", "*xero", "*sage", "*quickbooks", "bookkeeping", "filing"],
};

const AGENT_ENTRIES: Entry[] = AGENTS.map((a) => ({
  id: `agent-${a.slug}`,
  priced: true,
  path: agentHref(a),
  title: a.name,
  keywords: [`*${a.name.toLowerCase()}`, `*${a.short.toLowerCase()}`, ...(AGENT_TERMS[a.slug] || [])],
  text: [`${a.name}: ${a.tagline}`, a.summary, `It costs ${rands(a.monthly)} a month plus a ${rands(a.setup)} once-off setup fee (${MIN_TERM_MONTHS}-month minimum; pay annually for two months free and no setup fee).`],
  bullets: a.jobs.slice(0, 4),
  links: [L("Watch it work", agentHref(a)), L("Book a discovery call", agentContactHref(a))],
  chips: ["How does an AI project work?", "Is my data safe?"],
}));

// ── Generated: one entry per product, for direct questions ──────────────────
const PRODUCT_TERMS: Record<string, string[]> = {
  ecommerce: ["*e-commerce", "*ecommerce", "**e-commerce website", "**e-commerce site", "*online store", "*online shop", "*shop", "*sell online", "*store", "do you build online stores"],
  redesign: ["*redesign", "*revamp", "*upgrade my website", "*existing website", "*rebuild"],
  enterprise: ["*enterprise", "*admin portal", "*dashboard", "*self-updates"],
  essential: ["*essential", "*cheapest website", "*basic website", "*simple website"],
  multi: ["*professional website", "*most popular"],
  "profile-prem": ["*premium company profile", "*executive profile"],
  proposal: ["*proposal development", "*tender", "*bid"],
  advisory: ["*strategic advisory", "*business strategy"],
};

const PRODUCT_ENTRIES: Entry[] = PRODUCTS.filter((p) => PRODUCT_TERMS[p.id]).map((p) => ({
  id: `product-${p.id}`,
  priced: true,
  title: p.label,
  keywords: [`*${p.label.toLowerCase()}`, ...PRODUCT_TERMS[p.id]],
  text: [
    `${p.label}: ${priceText(p)}. ${p.subLabel}.`,
    `Typical timeline: about ${p.durationWeeks} week${p.durationWeeks > 1 ? "s" : ""}. You get a fixed price and scope upfront.`,
    ...campaignLine(),
  ],
  links: [L("Get a proposal", "/contact"), L("Estimate your project", "/tools/estimator")],
  chips: ["Show me your work", "What happens after I get in touch?"],
}));

// Specific entries first: on a tie, "linkedin agent" beats a general topic.
export const ENTRIES: Entry[] = [...PRODUCT_ENTRIES, ...AGENT_ENTRIES, ...TOPICS];

/** The entry for the page being viewed, so the assistant can offer it first. */
export const entryForPath = (pathname: string) =>
  ENTRIES.find((e) => e.path && pathname.replace(/\/$/, "") === e.path) || null;

