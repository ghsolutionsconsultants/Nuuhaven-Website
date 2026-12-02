import { pageMeta } from "@/lib/seo";
import FreelancerPage from "@/components/freelancer/FreelancerPage";

export const metadata = pageMeta({
  path: "/freelancer",
  title: "Freelancer? Join The Nuuhaven Network",
  description: "Work with Nuuhaven on a project-by-project basis. We're looking for elite designers, developers, writers and marketers who deliver premium work.",
  shareTitle: "Freelancers: join the Nuuhaven network",
  shareDescription: "Designers, developers, writers and marketers who deliver premium work: get paid project work with a growing South African agency.",
  image: "freelancer",
  imageAlt: "Join the Nuuhaven freelancer network",
});

export default function FreelancerPageRoute() {
  return <FreelancerPage />;
}
