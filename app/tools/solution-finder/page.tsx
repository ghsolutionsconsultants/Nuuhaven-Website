import { pageMeta } from "@/lib/seo";
import SolutionFinder from "@/components/tools/SolutionFinder";

export const metadata = pageMeta({
  path: "/tools/solution-finder",
  title: "Solution Finder | Find Your Perfect Package | Nuuhaven",
  description: "Answer 8 questions about your business and get a tailored package recommendation: Foundation, Growth or Transformation. Discover exactly what your business needs next.",
  shareTitle: "8 questions. The package your business actually needs.",
  shareDescription: "Answer 8 quick questions and get a tailored recommendation with indicative pricing. Free.",
  image: "solution-finder",
  imageAlt: "Nuuhaven solution finder questionnaire",
  keywords: ["brand package South Africa", "business solution finder", "digital package recommendation", "what does my business need"],
});

export default function SolutionFinderPage() {
  return <SolutionFinder />;
}
