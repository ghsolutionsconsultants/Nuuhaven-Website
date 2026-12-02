import { pageMeta } from "@/lib/seo";
import ContactPage from "@/components/contact/ContactPage";

export const metadata = pageMeta({
  path: "/contact",
  title: "Contact Nuuhaven | Start A Project",
  description: "Get in touch with Nuuhaven. Tell us about your business and we'll respond within 24 hours with a clear, strategic proposal.",
  shareTitle: "Start your project with Nuuhaven",
  shareDescription: "Tell us what you need. A personal reply within 24 hours, fixed pricing, no sales pressure. Websites from R3,500.",
  image: "contact",
  imageAlt: "Start your project with Nuuhaven: personal reply within 24 hours",
});

export default function ContactRoute() {
  return <ContactPage />;
}
