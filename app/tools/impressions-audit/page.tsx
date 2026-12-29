import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import ImpressionsAudit from "@/components/tools/ImpressionsAudit";

const META = {
  path: "/tools/impressions-audit",
  title: "First Impressions Audit: How Clients See You | Nuuhaven",
  description: "Find out how potential clients see your business on first contact, and what it is costing you. 5 questions, under 2 minutes, free and with no signup.",
  shareTitle: "What do clients see first? Free first impressions audit",
  shareDescription: "Find out how your business comes across on first contact, and what it's costing you. Free, takes 3 minutes.",
  image: "impressions-audit",
  imageAlt: "Nuuhaven first impressions audit",
};
export const metadata = pageMeta(META);

export default function ImpressionsAuditPage() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/tools/impressions-audit", crumb: "First impressions audit", parents: [["Free tools", "/tools"]] })} />
      <ImpressionsAudit />
    </>
  );
}
