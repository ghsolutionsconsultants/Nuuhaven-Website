import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import BusinessAssessment from "@/components/tools/BusinessAssessment";

const META = {
  path: "/tools/assessment",
  title: "Business Presence Assessment: Free Brand Score | Nuuhaven",
  description: "Score your business out of 100 across brand, digital, documentation, marketing and strategy. 10 questions, instant results and a list of what to fix first.",
  shareTitle: "Score your business presence out of 100",
  shareDescription: "10 questions across brand, digital, documentation, marketing and strategy. Instant score and a ranked list of what to fix first.",
  image: "assessment",
  imageAlt: "Nuuhaven business presence assessment score gauge",
};
export const metadata = pageMeta(META);

export default function AssessmentPage() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/tools/assessment", crumb: "Presence assessment", parents: [["Free tools", "/tools"]] })} />
      <BusinessAssessment />
    </>
  );
}
