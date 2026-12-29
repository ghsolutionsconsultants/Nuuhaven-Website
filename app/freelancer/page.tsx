import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import FreelancerPage from "@/components/freelancer/FreelancerPage";

const META = {
  path: "/freelancer",
  title: "Freelance Designers & Developers: Join Nuuhaven",
  description: "Work with Nuuhaven on a project-by-project basis. We're looking for elite designers, developers, writers and marketers who deliver premium work.",
  shareTitle: "Freelancers: join the Nuuhaven network",
  shareDescription: "Designers, developers, writers and marketers who deliver premium work: get paid project work with a growing South African agency.",
  image: "freelancer",
  imageAlt: "Join the Nuuhaven freelancer network",
};
export const metadata = pageMeta(META);

export default function FreelancerPageRoute() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/freelancer", crumb: "Freelancers" })} />
      <FreelancerPage />
    </>
  );
}
