// Question -> answer matching for the site assistant. No network, no model:
// a visitor's question is folded into tokens and scored against each entry's
// keywords (lib/chatKnowledge.ts).

import { ENTRIES, type Entry } from "@/lib/chatKnowledge";

// Words that mean the same thing to a visitor, folded to one token.
const SYN: Record<string, string> = {
  cost: "price", costs: "price", costing: "price", pricing: "price", prices: "price", priced: "price",
  fee: "price", fees: "price", charge: "price", charges: "price", quotation: "price",
  rate: "rate", rates: "rate", budgets: "budget", rand: "rands", r: "rands",
  mail: "email", emails: "email",
  hiya: "hi", hii: "hi", hallo: "hello", helo: "hello", heita: "hi",
  thankyou: "thanks", thx: "thanks", ty: "thanks",
  organisation: "company", organization: "company",
  jobs: "job", careers: "career", vacancies: "vacancy",
  watsapp: "whatsapp", whatapp: "whatsapp", wa: "whatsapp",
  ecommerce: "e commerce",
  webpage: "website", web: "website",
  logos: "logo", agents: "agent", bots: "bot",
};

// Too common to signal a topic on their own (still used inside phrases).
const STOP = new Set(
  ("a an the and or of to for in on at by with from is are am be was were it this that these those " +
    "i me my we our us you your do does did can could would should will what which who how when why where " +
    "tell about please any some have has get need want like know more info information just there here " +
    "its im also so if than then them they their much many yes no ok okay one").split(" "),
);

function fold(s: string) {
  return (
    " " +
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "")
      .replace(/\br\s?(\d)/g, " rands $1")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim() +
    " "
  );
}

function stem(w: string): string {
  if (SYN[w]) return SYN[w];
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") && !w.endsWith("us")) {
    const base = w.slice(0, -1);
    return SYN[base] || base;
  }
  return w;
}

const normalise = (s: string) => " " + fold(s).trim().split(" ").filter(Boolean).map(stem).join(" ").split(" ").filter(Boolean).join(" ") + " ";

type Term = { norm: string; single: string | null; weight: number };
const INDEX = ENTRIES.map((entry, order) => {
  const seen = new Set<string>();
  const terms: Term[] = [];
  for (const raw of entry.keywords) {
    const stars = raw.startsWith("**") ? 2 : raw.startsWith("*") ? 1 : 0;
    const norm = normalise(raw.slice(stars));
    const words = norm.trim().split(" ").filter(Boolean);
    if (!words.length || seen.has(norm)) continue;
    seen.add(norm);
    if (words.length === 1 && STOP.has(words[0])) continue;
    terms.push({ norm, single: words.length === 1 ? words[0] : null, weight: stars === 2 ? 5 : stars ? 3 : words.length > 1 ? 2 : 1 });
  }
  return { entry, order, terms };
});

/** Best entry for a question (null when nothing scores well enough to answer
 *  honestly) and a close runner-up to offer as a follow-up. */
export function match(question: string): { best: Entry | null; also: Entry | null } {
  const norm = normalise(question);
  const tokens = norm.trim().split(" ").filter(Boolean);
  if (!tokens.length) return { best: null, also: null };
  const meaningful = tokens.filter((t) => !STOP.has(t));
  const tokenSet = new Set(tokens);

  const scored: { entry: Entry; score: number; order: number }[] = [];
  for (const { entry, order, terms } of INDEX) {
    if (entry.maxTokens && tokens.length > entry.maxTokens) continue;
    let score = 0;
    for (const t of terms) if (t.single ? tokenSet.has(t.single) : norm.includes(t.norm)) score += t.weight;
    if (score > 0) scored.push({ entry, score, order });
  }
  scored.sort((a, b) => b.score - a.score || a.order - b.order);

  const threshold = Math.min(2, Math.max(1, meaningful.length));
  const top = scored[0];
  if (!top || top.score < threshold) return { best: null, also: null };
  // "How much is a logo?" — answer with the logo prices, not the general list.
  if (top.entry.id === "pricing") {
    const specific = scored.find((x) => x.entry.priced && x.score >= 2);
    if (specific) return { best: specific.entry, also: null };
  }
  const next = scored[1];
  const also = next && next.score >= top.score * 0.75 && next.score >= 2 ? next.entry : null;
  return { best: top.entry, also };
}

export const byId: Record<string, Entry> = Object.fromEntries(ENTRIES.map((e) => [e.id, e]));
