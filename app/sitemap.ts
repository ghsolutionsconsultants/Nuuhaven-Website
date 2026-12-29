import type { MetadataRoute } from "next";
import { ROUTES, SITE } from "@/lib/seo";

export const dynamic = "force-static";

// Client sites shown on /work, listed as that page's images for Google Images.
const WORK_IMAGES = ["consoledealers", "zante", "nucleus", "45one", "drnontu", "omn", "hlophe", "lona", "cta", "dtff"];

// Indexable pages only, each with the date its content really changed
// (ROUTES in lib/seo.ts), plus its images.
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((r) => ({
    url: r.path === "/" ? SITE : `${SITE}${r.path}`, // same form as the canonical link
    lastModified: r.updated,
    priority: r.priority,
    images: [
      `${SITE}/og/${r.image}.jpg`,
      ...(r.path === "/work" ? WORK_IMAGES.map((id) => `${SITE}/images/work/${id}.jpg`) : []),
    ],
  }));
}
