import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import SolutionFinder from "@/components/tools/SolutionFinder";

const META = {
  path: "/tools/solution-finder",
  title: "Solution Finder: The Right Business Package | Nuuhaven",
  description: "Answer 8 questions about your business and get a tailored package: Foundation, Growth or Transformation, with indicative pricing. Free and with no signup.",
  shareTitle: "8 questions. The package your business actually needs.",
  shareDescription: "Answer 8 quick questions and get a tailored recommendation with indicative pricing. Free.",
  image: "solution-finder",
  imageAlt: "Nuuhaven solution finder questionnaire",
};
export const metadata = pageMeta(META);

export default function SolutionFinderPage() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/tools/solution-finder", crumb: "Solution finder", parents: [["Free tools", "/tools"]] })} />
      <SolutionFinder />
    </>
  );
}
