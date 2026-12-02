import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import ImpressionsAudit from "@/components/tools/ImpressionsAudit";

export const metadata = pageMeta({
  path: "/tools/impressions-audit",
  title: "First Impressions Audit | Nuuhaven",
  description: "See how potential clients perceive your business on first contact, and exactly what it's costing you.",
  shareTitle: "What do clients see first? Free first impressions audit",
  shareDescription: "Find out how your business comes across on first contact, and what it's costing you. Free, takes 3 minutes.",
  image: "impressions-audit",
  imageAlt: "Nuuhaven first impressions audit",
});

export default function ImpressionsAuditPage() {
  return (
    <Suspense>
      <ImpressionsAudit />
    </Suspense>
  );
}
