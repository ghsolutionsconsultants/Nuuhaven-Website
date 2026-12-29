// The AI agents Nuuhaven sells. Single source for the home page demo theatre,
// the /ai page, each /ai/agents/[slug] page, the contact form, the footer and
// the sitemap. Demo scripts use sample businesses (no real clients named).

export const ABOUT_NUUHAVEN =
  "Nuuhaven is a Johannesburg AI and digital studio. We build AI agents that do real work for South African businesses, finding new clients, answering customers and running your LinkedIn and social media, and the websites and brands they run on.";
export const ABOUT_SHORT = "AI agents, websites and brands for South African businesses.";

export type DemoStep = { tool: string; text: string };
export type Agent = {
  slug: string;
  name: string;
  short: string; // a few words, for chips and tabs
  tagline: string;
  summary: string;
  jobs: string[];
  connects: string[];
  forWho: string[];
  trigger: string;
  steps: DemoStep[];
  result: "outreach" | "linkedin" | "social" | "marketing" | "sales" | "support" | "admin";
  faq: [string, string][];
  /** Pricing (rand). Annual = 10 x monthly (two months free) and no setup fee. */
  setup: number;
  monthly: number;
  includes: string[];
};

export const AGENTS: Agent[] = [
  {
    slug: "sales-outreach-agent",
    name: "Sales Outreach Agent",
    short: "Sales outreach",
    tagline: "Cold emails that win you new clients, every week.",
    summary:
      "Runs your cold email outreach. It finds businesses that match your ideal customer, researches each one, writes a personal cold email about what it found, follows up politely and books meetings in your calendar, so your pipeline fills itself while you do the work.",
    jobs: [
      "Finds new businesses that match your ideal customer every week",
      "Researches each one: their website, services, size and what they need",
      "Writes a personal cold email for each prospect, never a template blast",
      "Sends polite follow-ups to people who have not replied",
      "Sends from your own mailbox at a steady, safe pace",
      "Sorts replies, books meetings and stops the moment someone says no",
    ],
    connects: ["Your email (Microsoft 365, Google Workspace or your own domain)", "Google or Outlook calendar", "Your CRM or a simple Google Sheet", "LinkedIn and company websites for research"],
    forWho: ["B2B service businesses", "Agencies and consultants", "Suppliers and manufacturers", "Software and IT companies"],
    trigger: "Monday 06:00 · weekly prospecting run",
    steps: [
      { tool: "Find", text: "Finds 25 new businesses that match your ideal customer" },
      { tool: "Research", text: "Reads each website and notes what they need" },
      { tool: "Write", text: "Writes a personal cold email for each one, mentioning what it found" },
      { tool: "Send", text: "Sends from your mailbox at a steady pace, each with an opt-out" },
      { tool: "Book", text: "Two replies: books a meeting and logs both in your CRM" },
    ],
    result: "outreach",
    faq: [
      ["Is cold outreach legal in South Africa?", "We set the agent up with POPIA in mind: business contacts only, a clear opt-out in every message, your do-not-contact list respected and no further emails once someone says no. We take you through the rules for your industry in the discovery call."],
      ["Will it send from my own email address?", "Yes. It sends from your mailbox on your domain, at a steady pace that protects your email reputation, and we set up the technical records (SPF, DKIM and DMARC) so your emails land in the inbox, not spam."],
      ["Will the emails sound robotic?", "No. Each email is written for that business, using what the agent found on their website, in your voice. You approve the first batches before anything sends on its own."],
      ["Who do the replies go to?", "Replies land in your own inbox. The agent sorts them, books meetings with interested prospects and flags anything that needs you."],
    ],
    setup: 2500,
    monthly: 2500,
    includes: ["Up to 300 new prospects researched and cold-emailed a month", "Personal cold emails and polite follow-ups", "Reply sorting and meeting booking", "Weekly pipeline report"],
  },
  {
    slug: "linkedin-agent",
    name: "LinkedIn Agent",
    short: "LinkedIn",
    tagline: "Your LinkedIn, posted every week in your voice.",
    summary:
      "Plans a month of LinkedIn content from your business, writes posts and carousels in your voice, suggests replies to comments and tells you what worked. Nothing goes live until you approve it.",
    jobs: [
      "Builds a monthly content calendar from your services, wins and industry news",
      "Writes posts and carousel slides in your voice",
      "Suggests replies to comments and messages",
      "Schedules approved posts for the times your audience is online",
      "Sends a weekly report on what performed and what to post next",
    ],
    connects: ["Your LinkedIn page and profile", "Your website and company documents", "Google Drive or OneDrive", "WhatsApp or email for approvals"],
    forWho: ["Founders and consultants", "Professional services firms", "B2B companies", "Recruiters and property agents"],
    trigger: "Monday 07:00 · weekly content run",
    steps: [
      { tool: "Research", text: "Reads your website, your last 20 posts and this week's industry news" },
      { tool: "Plan", text: "Picks three topics your buyers care about this week" },
      { tool: "Write", text: "Writes a post in your voice and a five-slide carousel" },
      { tool: "Approve", text: "Sends the draft to you on WhatsApp for approval" },
      { tool: "Schedule", text: "Approved. Scheduled for Tuesday at 08:30" },
    ],
    result: "linkedin",
    faq: [
      ["Will it post without me?", "No. By default every post comes to you for approval first. Once you trust it, you can let it publish certain kinds of posts on its own."],
      ["Will it sound like me?", "We set it up with your past posts, your website and a short voice guide, so drafts read like you. You can correct it and it learns your preferences."],
      ["Can it manage a company page and my personal profile?", "Yes. It can plan and draft for both, with separate voices for the company and for you."],
    ],
    setup: 1500,
    monthly: 2000,
    includes: ["Up to 12 posts and 4 carousels a month", "Your company page and one personal profile", "Reply suggestions for comments and messages", "Weekly performance report"],
  },
  {
    slug: "social-media-agent",
    name: "Social Media Agent",
    short: "Social media",
    tagline: "One idea, a week of posts on every platform.",
    summary:
      "Turns one photo, product or idea into posts for Instagram, Facebook and TikTok, writes captions and hashtags, plans your calendar and answers comments and messages, flagging anything that needs you.",
    jobs: [
      "Turns one idea into posts, Reels scripts and stories for each platform",
      "Writes captions and hashtags that fit each platform",
      "Plans and schedules your content calendar",
      "Replies to comments and DMs, and flags the ones that need you",
      "Monthly summary of growth and your best posts",
    ],
    connects: ["Instagram and Facebook (Meta Business Suite)", "TikTok", "A shared photo folder", "WhatsApp or email for approvals"],
    forWho: ["Retail and online stores", "Restaurants, salons and studios", "Events and hospitality", "Personal brands"],
    trigger: "Event photos added to the shared folder",
    steps: [
      { tool: "See", text: "Looks at the photos and this Saturday's event details" },
      { tool: "Write", text: "Writes captions for Instagram, Facebook and TikTok" },
      { tool: "Create", text: "Drafts a 15-second Reel script and three story frames" },
      { tool: "Schedule", text: "Picks hashtags and the best time to post on each platform" },
      { tool: "Reply", text: "Overnight: answers 14 comments and flags 2 for you" },
    ],
    result: "social",
    faq: [
      ["Does it create the images and videos too?", "It writes the scripts, captions and story text and can produce simple graphics from your brand templates. For photo and video shoots, it works from the content you or your team supply."],
      ["Which platforms does it work with?", "Instagram, Facebook and TikTok, with LinkedIn covered by our LinkedIn Agent. We confirm the exact set in the discovery call."],
      ["What if someone complains in the comments?", "Complaints and sensitive messages are flagged to you straight away rather than answered automatically."],
    ],
    setup: 1500,
    monthly: 2000,
    includes: ["Up to 3 platforms: Instagram, Facebook, TikTok", "Up to 20 posts a month, plus stories and Reel scripts", "Comment and DM replies, with complaints flagged to you", "Monthly growth report"],
  },
  {
    slug: "marketing-agent",
    name: "Marketing Agent",
    short: "Marketing",
    tagline: "Campaigns planned, written, tested and reported.",
    summary:
      "Plans campaigns, writes email newsletters and ad variations, tests what works, watches the results and tells you in plain English what to change next.",
    jobs: [
      "Plans campaigns around your goals and calendar",
      "Writes email newsletters, ad copy and landing page headlines",
      "Tests subject lines and ad variations to find the winner",
      "Tracks results across email, ads and your website",
      "Weekly plain-English report with next steps",
    ],
    connects: ["Your email platform (for example Mailchimp)", "Google and Meta ads accounts", "Google Analytics", "Your website"],
    forWho: ["Businesses running promotions", "Online stores", "Service businesses with a customer list", "Marketing teams of one"],
    trigger: "New campaign brief: summer season tickets",
    steps: [
      { tool: "Plan", text: "Turns the brief into a two-week campaign plan" },
      { tool: "Write", text: "Writes three ad variations and the landing page headline" },
      { tool: "Email", text: "Builds the newsletter for your customer list" },
      { tool: "Test", text: "Sends to a test group and picks the best subject line" },
      { tool: "Report", text: "Friday: results report with what to change next week" },
    ],
    result: "marketing",
    faq: [
      ["Does it spend my ad budget?", "Only within limits you set, and only if you want it to. Many clients start with the agent preparing campaigns and reports while they press the button."],
      ["Do I need an existing customer list?", "No. It can run ads and content to build one, and it works with the list you have if you do."],
      ["How do I see results?", "A short weekly report by email or WhatsApp, in plain English, with the numbers that matter and what to do next."],
    ],
    setup: 2500,
    monthly: 2500,
    includes: ["Up to 2 campaigns a month", "Email newsletters, ad copy and landing page headlines", "Subject line and ad testing", "Weekly report (ad spend billed separately)"],
  },
  {
    slug: "sales-agent",
    name: "Sales & Lead Agent",
    short: "Sales & leads",
    tagline: "Every enquiry answered in seconds, day or night.",
    summary:
      "Replies to every enquiry within seconds, asks the right questions, scores the lead, books a meeting in your calendar and follows up until they answer, so no lead goes cold.",
    jobs: [
      "Replies to enquiries from your website, WhatsApp, email and social media",
      "Asks qualifying questions: needs, budget and timeline",
      "Scores each lead so you focus on the best ones",
      "Books meetings straight into your calendar",
      "Follows up automatically and updates your CRM",
    ],
    connects: ["Your website forms", "WhatsApp Business", "Google or Outlook calendar", "Your CRM or a simple Google Sheet"],
    forWho: ["Service businesses", "Property and estate agents", "Consultants and agencies", "Car, finance and insurance sales"],
    trigger: "New website enquiry at 21:47",
    steps: [
      { tool: "Reply", text: "Replies within 40 seconds with a personal message" },
      { tool: "Qualify", text: "Asks about needs, budget and timeline" },
      { tool: "Score", text: "Scores the lead: hot, ready to buy this month" },
      { tool: "Book", text: "Books a call for Thursday at 10:00 in your calendar" },
      { tool: "CRM", text: "Adds the lead to your CRM and alerts your team" },
    ],
    result: "sales",
    faq: [
      ["Will customers know it is an AI?", "We recommend it introduces itself as your assistant, and it hands over to a person whenever someone asks or the conversation needs one."],
      ["Does it work after hours?", "Yes. It answers 24/7, which is when many enquiries arrive and go cold."],
      ["Do I need a CRM?", "No. It can keep leads in a simple Google Sheet, or connect to the CRM you already use."],
    ],
    setup: 2500,
    monthly: 2000,
    includes: ["Enquiries from your website, WhatsApp, email and social media", "Up to 500 leads a month", "Lead scoring and calendar booking", "Automatic follow-ups and CRM updates"],
  },
  {
    slug: "customer-service-agent",
    name: "Customer Service Agent",
    short: "Customer service",
    tagline: "WhatsApp and website support that never sleeps.",
    summary:
      "Answers customer questions on WhatsApp and your website from your own information, books and changes appointments, sends reminders and hands complex cases to your team with the full conversation.",
    jobs: [
      "Answers questions from your FAQs, prices, policies and opening hours",
      "Books, moves and confirms appointments",
      "Sends confirmations and reminders",
      "Tracks orders and answers delivery questions",
      "Hands complex or sensitive cases to your team",
    ],
    connects: ["WhatsApp Business Platform", "A chat window on your website", "Your booking calendar", "Your order or job system"],
    forWho: ["Medical and dental practices", "Salons, spas and studios", "Online stores", "Transport and logistics"],
    trigger: "Customer message on WhatsApp at 22:15",
    steps: [
      { tool: "Understand", text: "Reads the question: wants a check-up on Thursday" },
      { tool: "Check", text: "Checks the practice calendar and opening hours" },
      { tool: "Book", text: "Offers two times and books the one the customer picks" },
      { tool: "Remind", text: "Sends the confirmation and schedules a reminder" },
      { tool: "Log", text: "Logs the booking for the front desk" },
    ],
    result: "support",
    faq: [
      ["Can it work on our existing WhatsApp number?", "Usually yes, by moving the number to the WhatsApp Business Platform. We take you through the options in the discovery call."],
      ["What if it does not know the answer?", "It says so and hands the conversation to your team, rather than guessing."],
      ["Which languages does it speak?", "English by default, and it can reply in other languages your customers use. We test the languages you need before launch."],
    ],
    setup: 2500,
    monthly: 1500,
    includes: ["WhatsApp and website chat", "Up to 1,000 conversations a month", "Bookings, reminders and hand-over to your team", "WhatsApp message fees from Meta billed at cost"],
  },
  {
    slug: "admin-agent",
    name: "Admin & Document Agent",
    short: "Admin & documents",
    tagline: "Invoices, forms and paperwork, captured and filed.",
    summary:
      "Reads invoices, quotes, forms and emails, captures the data, checks it, files it in the right place and sends you a summary, taking hours of admin off your team every week.",
    jobs: [
      "Reads invoices, statements, quotes and forms",
      "Captures the data into your accounting system or spreadsheet",
      "Checks totals and flags mismatches",
      "Files documents in the right folders",
      "Prepares summaries and simple reports",
    ],
    connects: ["Your email inbox", "Xero, Sage or QuickBooks", "Google Drive or OneDrive", "Excel or Google Sheets"],
    forWho: ["Accounting and law firms", "Construction and trades", "Logistics companies", "Any team buried in paperwork"],
    trigger: "12 supplier invoices arrive by email",
    steps: [
      { tool: "Read", text: "Reads each invoice: supplier, amount, VAT and due date" },
      { tool: "Check", text: "Checks the totals and flags one mismatch" },
      { tool: "Capture", text: "Captures 11 invoices in your accounting system" },
      { tool: "File", text: "Files the PDFs in each supplier's folder" },
      { tool: "Summary", text: "Sends you a summary with the one invoice to check" },
    ],
    result: "admin",
    faq: [
      ["Is it accurate?", "It checks totals and flags anything unusual for a person to review instead of guessing. You decide which documents it may capture on its own."],
      ["Which systems does it work with?", "Common ones include Xero, Sage, QuickBooks, Excel and Google Sheets. We confirm your setup in the discovery call."],
      ["Is our financial data safe?", "It only gets access to the folders and systems it needs, and we design it with POPIA in mind."],
    ],
    setup: 2500,
    monthly: 2000,
    includes: ["Up to 500 documents a month", "Capture into your accounting system or spreadsheet", "Checks, flags and filing", "Weekly summary"],
  },
];

export const agentBySlug = (slug: string) => AGENTS.find((a) => a.slug === slug);
export const agentHref = (a: Agent) => `/ai/agents/${a.slug}`;
export const agentContactHref = (a: Agent) => `/contact?service=AI%20Agents&agent=${a.slug}`;

/** How every AI project runs (shared by /ai and the agent pages). */
export const AI_PROCESS: [string, string][] = [
  ["Free AI discovery call", "We look at how your business runs and find the jobs where an agent will save the most time or win the most customers."],
  ["Design and pilot", "We build one focused agent for one job and test it with your team on real work before it goes live."],
  ["Launch", "We connect it to your channels and systems and show your team how to work alongside it."],
  ["Improve and support", "We monitor it, tune it every month and add new skills as your business grows."],
];

/* ── Pricing ──────────────────────────────────────────────────────────────
   Set December 2026 against the South African market: self-serve chatbot
   tools run about R500 to R2,500 a month with no custom build, agency
   WhatsApp automation about R1,500 to R5,000 a month, custom agent builds
   R20,000 to R150,000 upfront, social media management about R3,000 to
   R9,000 a month, outsourced lead generation about R8,000 to R25,000 a
   month. Nuuhaven sits between self-serve and custom agencies:
   a done-for-you agent with a small setup fee and a monthly subscription.
   Annual plans: pay for 10 months, get 12, and no setup fee. */
export const ANNUAL_MONTHS = 10;
export const MIN_TERM_MONTHS = 3;
export const annual = (a: Pick<Agent, "monthly">) => a.monthly * ANNUAL_MONTHS;
export const AGENTS_FROM = Math.min(...AGENTS.map((a) => a.monthly));
export const BUNDLE = { name: "AI Team", agents: 3, monthly: 4900, annual: 4900 * ANNUAL_MONTHS };
export const rands = (n: number) => "R" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const AI_PRICE_FAQ: [string, string] = [
  "What does an AI agent cost?",
  `AI agents start at ${rands(AGENTS_FROM)} a month plus a once-off setup fee, on a ${MIN_TERM_MONTHS}-month minimum. Pay annually and you get two months free and no setup fee. Three agents together (the ${BUNDLE.name}) are ${rands(BUNDLE.monthly)} a month. Custom AI apps and automation are quoted after a free discovery call. WhatsApp message fees from Meta and any ad spend are billed at cost.`,
];

export function agentSeo(a: Agent) {
  const long = `AI ${a.name} for South African Businesses | Nuuhaven`;
  const title = long.length <= 60 ? long : `AI ${a.name} for SA Businesses | Nuuhaven`;
  let description = `${a.tagline} Nuuhaven's AI ${a.name} for South African businesses. Watch the live demo and book a free AI discovery call.`;
  if (description.length > 160) description = `${a.tagline} Watch Nuuhaven's AI ${a.name} at work and book a free AI discovery call.`;
  return { title, description };
}
