import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import CostEstimator from "@/components/tools/CostEstimator";

const META = {
  path: "/tools/estimator",
  title: "Website Cost Calculator South Africa | Nuuhaven",
  description: "How much does a website cost in South Africa? Build your scope and get an instant price range. Websites from R3,500, plus branding and company profiles.",
  shareTitle: "What will your website cost? Price it in 60 seconds",
  shareDescription: "Pick what you need and see your investment range update live. Websites from R3,500. Free, no commitment.",
  image: "estimator",
  imageAlt: "Nuuhaven project cost estimator showing an investment range",
};
export const metadata = pageMeta(META);

export default function EstimatorPage() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/tools/estimator", crumb: "Cost estimator", parents: [["Free tools", "/tools"]] })} />
      <CostEstimator />
    </>
  );
}
