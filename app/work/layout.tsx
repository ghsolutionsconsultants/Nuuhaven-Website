import { pageMeta, pageGraph, SITE, ORG_REF } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";

// The live client sites listed on /work (keep in step with CLIENTS in page.tsx).
const PORTFOLIO: [string, string, string][] = [
  ["Console Dealers", "https://ghsolutionsconsultants.github.io/consoledealers/", "Gaming marketplace"],
  ["Zante Beauty", "https://zantebeauty.co.za", "Online hair store"],
  ["Nucleus Systems", "https://nucleus-systems.com", "Digital trust assurance"],
  ["Outdoor Movie Nights", "https://outdoormovienights.co.za", "Outdoor cinema events"],
  ["Hlophe Outdoor Media", "https://hlophemedia.co.za", "Township outdoor advertising"],
  ["Lona Premium Shuttles", "https://lonapremiumshuttles.com", "Premium passenger transport"],
  ["45one", "https://45one.co.za", "Football content platform"],
  ["Dr Nontu Medical Practice", "https://drnontu.co.za", "GP practice"],
  ["Code Trust Assurance", "https://codetrustassurance.com", "Software assurance framework"],
  ["Digital Trust Futures Foundation", "https://digitaltrustfuturesfoundation.org", "Non-profit"],
];
const PROJECTS = {
  "@type": "ItemList",
  "@id": `${SITE}/work#projects`,
  name: "Nuuhaven client websites",
  numberOfItems: PORTFOLIO.length,
  itemListElement: PORTFOLIO.map(([name, url, about], i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "WebSite", name, url, description: about, creator: ORG_REF },
  })),
};

const META = {
  path: "/work",
  title: "Web Design Portfolio: 10 Live Client Sites | Nuuhaven",
  description: "See 10 live websites and brands Nuuhaven built for South African businesses: an online store, a gaming marketplace, a clinic, events and non-profits.",
  shareTitle: "10 live client projects: see what Nuuhaven builds",
  shareDescription: "A gaming marketplace, an online hair store, a medical practice, a software trust standard and more. Websites and brands for South African businesses, every one of them live. Websites from R3,500.",
  image: "work",
  imageAlt: "Nuuhaven portfolio: screenshots of ten live client websites",
};
export const metadata = pageMeta(META);

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/work", type: "CollectionPage", crumb: "Portfolio", mainEntity: { "@id": `${SITE}/work#projects` }, extra: [PROJECTS] })} />
      {children}
    </>
  );
}
