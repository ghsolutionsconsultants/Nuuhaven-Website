import type { Metadata } from "next";
import { redirect } from "next/navigation";

// These addresses only redirect to the home page, so keep them out of search
// results (and out of the sitemap) rather than as copies of the home page.
export const metadata: Metadata = { robots: { index: false, follow: true } };
import { getAllPosts } from "@/lib/content";

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export default function PostPage() {
  redirect("/");
}
