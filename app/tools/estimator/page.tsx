import { pageMeta } from "@/lib/seo";
import CostEstimator from "@/components/tools/CostEstimator";

export const metadata = pageMeta({
  path: "/tools/estimator",
  title: "Project Cost Estimator | Nuuhaven",
  description: "Build your project scope and get an instant investment range. Websites from R3,500, plus brand identity, company profiles, marketing assets and more. No commitment required.",
  shareTitle: "What will your website cost? Price it in 60 seconds",
  shareDescription: "Pick what you need and see your investment range update live. Websites from R3,500. Free, no commitment.",
  image: "estimator",
  imageAlt: "Nuuhaven project cost estimator showing an investment range",
  keywords: ["website cost South Africa", "brand design price", "project cost estimator", "digital agency pricing Johannesburg"],
});

export default function EstimatorPage() {
  return <CostEstimator />;
}
