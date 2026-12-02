// One price list for the whole site. Every tool, report and price label reads
// from here, so a price change is made once.
//
// Pricing rules (December 2026):
//   - Websites come in three packs: Essential R3,500 and Professional R7,500
//     (fixed prices; Professional is the most popular), and Enterprise from
//     R15,000 to R50,000 depending on scope.
//   - Landing pages are not sold on their own.
//   - Brand identity packs start at R3,500.
//   - LinkedIn page management is a retainer from R5,000 a month.
//   - Social media setup is not sold as a product.
//   - Every other product moved up by the same step (about 20%), rounded up to
//     the next R500.
//   - Nothing sells for R500 or less.

export type Category = "Website" | "Brand" | "Documentation" | "Marketing" | "Support";

export interface Product {
  id: string;
  category: Category;
  label: string;
  subLabel: string;
  min: number;
  max: number;
  monthly?: boolean;
  durationWeeks: number;
  complexity: number;
}

export const PRODUCTS: Product[] = [
  { id: "essential", category: "Website", label: "Essential Website", subLabel: "Custom design, core pages and a contact form · about 1 week", min: 3500, max: 3500, durationWeeks: 1, complexity: 1 },
  { id: "multi", category: "Website", label: "Professional Website", subLabel: "Adds motion, dark & light themes and interactive features · 1–2 weeks", min: 7500, max: 7500, durationWeeks: 2, complexity: 2 },
  { id: "redesign", category: "Website", label: "Website Redesign & Upgrade", subLabel: "Rebuild an existing site properly", min: 3500, max: 6500, durationWeeks: 2, complexity: 2 },
  { id: "enterprise", category: "Website", label: "Enterprise Website", subLabel: "Adds an admin portal, dashboard and unlimited self-updates · 2–3 weeks", min: 15000, max: 50000, durationWeeks: 3, complexity: 3 },
  { id: "ecommerce", category: "Website", label: "E-Commerce Website", subLabel: "Online store — sell products or services directly", min: 6000, max: 22000, durationWeeks: 4, complexity: 3 },
  { id: "brand-basic", category: "Brand", label: "Brand Identity Pack", subLabel: "Logo, colours, typography", min: 3500, max: 6000, durationWeeks: 1, complexity: 1 },
  { id: "brand-refresh", category: "Brand", label: "Brand Refresh & Guidelines", subLabel: "Modernise an existing identity", min: 4000, max: 7500, durationWeeks: 2, complexity: 2 },
  { id: "brand-premium", category: "Brand", label: "Premium Brand Identity", subLabel: "Full brand standards + guidelines", min: 6000, max: 12000, durationWeeks: 2, complexity: 2 },
  { id: "profile-std", category: "Documentation", label: "Company Profile", subLabel: "Standard (8–12 pages)", min: 2000, max: 4000, durationWeeks: 1, complexity: 1 },
  { id: "profile-prem", category: "Documentation", label: "Premium Company Profile", subLabel: "Executive (16–24 pages)", min: 4000, max: 7500, durationWeeks: 2, complexity: 2 },
  { id: "docs", category: "Documentation", label: "Business Documentation", subLabel: "Proposals, presentations, templates", min: 1500, max: 3000, durationWeeks: 1, complexity: 1 },
  { id: "proposal", category: "Documentation", label: "Proposal Development", subLabel: "Professional proposals that win business", min: 2000, max: 5000, durationWeeks: 1, complexity: 1 },
  { id: "marketing", category: "Marketing", label: "Marketing Assets Pack", subLabel: "Collateral, banners, templates", min: 2000, max: 5000, durationWeeks: 1, complexity: 1 },
  { id: "linkedin", category: "Marketing", label: "LinkedIn Page Management", subLabel: "Monthly retainer: content, posting and page growth", min: 5000, max: 8000, monthly: true, durationWeeks: 4, complexity: 2 },
  { id: "retainer", category: "Support", label: "Monthly Retainer", subLabel: "Ongoing updates & brand management", min: 1500, max: 3500, monthly: true, durationWeeks: 4, complexity: 1 },
  { id: "advisory", category: "Support", label: "Strategic Advisory", subLabel: "1-on-1 strategy sessions & commercial roadmap", min: 2500, max: 10000, durationWeeks: 2, complexity: 2 },
  { id: "advisory-session", category: "Support", label: "Strategic Advisory Session", subLabel: "A focused working session", min: 2500, max: 5000, durationWeeks: 1, complexity: 1 },
];

const BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p])) as Record<string, Product>;

export const product = (id: string): Product => {
  const p = BY_ID[id];
  if (!p) throw new Error(`Unknown product: ${id}`);
  return p;
};

/** 3000 -> "3,000" (fixed grouping, so the server and the browser agree) */
export const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const zar = (n: number) => `R ${group(n)}`;

/** "R 3,500" for a fixed price, "R 15,000 – R 50,000" for a range, "/mo" for retainers.
 *  `f` adjusts the figures (e.g. the festive discount). */
export const priceText = (p: Product, f: (n: number) => number = (n) => n) =>
  `${p.min === p.max ? zar(f(p.min)) : `${zar(f(p.min))} – ${zar(f(p.max))}`}${p.monthly ? "/mo" : ""}`;

export const range = (id: string) => priceText(product(id));

/** "From R3,500" (compact form used on tiles) */
export const fromPrice = (id: string) => `From R${group(product(id).min)}`;

/** The cheapest product in a category, e.g. websites start at R3,500. */
export const categoryFrom = (c: Category) => Math.min(...PRODUCTS.filter((p) => p.category === c).map((p) => p.min));

export const WEBSITE_FROM = categoryFrom("Website");
