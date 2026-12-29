import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import ToolsIndex from "@/components/tools/ToolsIndex";

const META = {
  path: "/tools",
  title: "Free Business Tools: Brand Score & Cost Estimator | Nuuhaven",
  description: "Four free tools for South African businesses: score your brand presence, audit first impressions, find your package and price your website. No signup.",
  shareTitle: "4 free tools to check your business presence",
  shareDescription: "Score your brand, audit your first impression, find the right package and price your project. Free, no signup, results in minutes.",
  image: "tools",
  imageAlt: "Nuuhaven free business tools: assessment, impressions audit, solution finder and cost estimator",
};
export const metadata = pageMeta(META);

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/tools", type: "CollectionPage", crumb: "Free tools" })} />
      <ToolsIndex />
    </>
  );
}
