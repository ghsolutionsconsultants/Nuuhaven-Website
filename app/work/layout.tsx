import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  path: "/work",
  title: "Our Work | Nuuhaven Portfolio & Command Centre",
  description: "Explore the client ecosystems we've built: websites, brand identities, company profiles and digital platforms for businesses across South Africa. 10 live projects.",
  shareTitle: "10 live client projects: see what Nuuhaven builds",
  shareDescription: "A gaming marketplace, an online hair store, a medical practice, a software trust standard and more. Websites and brands for South African businesses, every one of them live. Websites from R3,500.",
  image: "work",
  imageAlt: "Nuuhaven portfolio: screenshots of ten live client websites",
  keywords: ["Nuuhaven portfolio", "brand design South Africa", "website design Johannesburg", "digital agency work"],
});

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
