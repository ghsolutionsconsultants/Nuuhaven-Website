import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import ContactPage from "@/components/contact/ContactPage";

const META = {
  path: "/contact",
  title: "Contact Nuuhaven: Get a Website or Branding Quote",
  description: "Tell us about your business and get a clear proposal within 24 hours. WhatsApp 067 717 9269 or email tshepang@nuuhaven.com. Based in Johannesburg.",
  shareTitle: "Start your project with Nuuhaven",
  shareDescription: "Tell us what you need. A personal reply within 24 hours, fixed pricing, no sales pressure. Websites from R3,500.",
  image: "contact",
  imageAlt: "Start your project with Nuuhaven: personal reply within 24 hours",
};
export const metadata = pageMeta(META);

export default function ContactRoute() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/contact", type: "ContactPage", crumb: "Contact" })} />
      <ContactPage />
    </>
  );
}
