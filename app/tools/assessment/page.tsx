import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import BusinessAssessment from "@/components/tools/BusinessAssessment";

export const metadata = pageMeta({
  path: "/tools/assessment",
  title: "Business Presence Assessment | Nuuhaven",
  description: "Score your business across 5 areas: brand, digital, documentation, marketing and strategy. 10 questions, instant results and a ranked list of exactly what to fix first.",
  shareTitle: "Score your business presence out of 100",
  shareDescription: "10 questions across brand, digital, documentation, marketing and strategy. Instant score and a ranked list of what to fix first.",
  image: "assessment",
  imageAlt: "Nuuhaven business presence assessment score gauge",
  keywords: ["business brand assessment", "digital presence score", "business maturity check South Africa", "brand audit tool"],
});

export default function AssessmentPage() {
  return (
    <Suspense>
      <BusinessAssessment />
    </Suspense>
  );
}
