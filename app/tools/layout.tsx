import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  path: "/tools",
  title: "Free Business Tools | Nuuhaven",
  description: "Free diagnostic tools for South African businesses: score your brand presence, audit your first impressions, find your ideal solution and estimate your project investment. No signup required.",
  shareTitle: "4 free tools to check your business presence",
  shareDescription: "Score your brand, audit your first impression, find the right package and price your project. Free, no signup, results in minutes.",
  image: "tools",
  imageAlt: "Nuuhaven free business tools: assessment, impressions audit, solution finder and cost estimator",
  keywords: ["free business tools", "brand assessment", "business maturity score", "project cost estimator South Africa"],
});

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
