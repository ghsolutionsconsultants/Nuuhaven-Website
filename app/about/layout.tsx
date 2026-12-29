import { pageMeta, pageGraph, SITE, ORG_REF } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

const META = {
  path: "/about",
  title: "About Nuuhaven: Big 4 Strategy Meets AI & Design | Nuuhaven",
  description: "Nuuhaven is a Johannesburg AI and digital studio. Founder Tshepang Ramatsoma brings a Big 4 advisory background to AI agents, websites and brands.",
  shareTitle: "The strategist behind Nuuhaven",
  shareDescription: "Big 4 advisory background, creative execution. Meet the founder who builds brands and websites that make businesses look established.",
  image: "about",
  imageAlt: "Nuuhaven founder Tshepang Ramatsoma, strategy-led brand and digital partner",
};
export const metadata = pageMeta(META);

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/about", type: "AboutPage", crumb: "About", mainEntity: { "@id": `${SITE}/about#founder` }, extra: [{ "@type": "Person", "@id": `${SITE}/about#founder`, name: "Tshepang Ramatsoma", jobTitle: "Founder & Managing Director", worksFor: ORG_REF, url: `${SITE}/about`, sameAs: ["https://www.linkedin.com/in/tshepang-ramatsoma-8b0518260/"] }] })} />
      {children}
    </>
  );
}
