import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  path: "/about",
  title: "About Nuuhaven | Strategic Brand & Digital Partner",
  description: "Meet Tshepang Ramatsoma, founder of Nuuhaven. Big 4 advisory background meets creative execution: strategy-led branding, digital presence and business transformation, based in Johannesburg.",
  shareTitle: "The strategist behind Nuuhaven",
  shareDescription: "Big 4 advisory background, creative execution. Meet the founder who builds brands and websites that make businesses look established.",
  image: "about",
  imageAlt: "Nuuhaven founder Tshepang Ramatsoma, strategy-led brand and digital partner",
  keywords: ["Nuuhaven founder", "Tshepang Ramatsoma", "brand strategy South Africa", "digital transformation Johannesburg"],
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
