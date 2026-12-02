import { pageMeta } from "@/lib/seo";
import { CAMPAIGN } from "@/lib/campaign";
import OfferPage from "@/components/festive/OfferPage";

export const metadata = pageMeta({
  path: CAMPAIGN.href,
  title: `${CAMPAIGN.name} Offer | 10% Off + Free Hosting & Domain | Nuuhaven`,
  description: `Nuuhaven's festive season special for 2027 business owners: 10% off every product, plus free hosting and a free domain for a year with any website. Websites from R3,150 with the discount. Ends ${CAMPAIGN.endsLabel}.`,
  shareTitle: "Starting a business in 2027? 10% off + a free year of hosting & domain",
  shareDescription: `Nuuhaven's ${CAMPAIGN.name} festive special: 10% off brand, websites, profiles and marketing, plus free hosting and a domain for your first year. Ends ${CAMPAIGN.endsLabel}.`,
  image: "offer",
  imageAlt: `${CAMPAIGN.name} offer: 10% off every product, free hosting and domain for 1 year`,
  keywords: ["website special South Africa", "new business website deal", "free hosting and domain", "festive season special", "Nuuhaven offer 2027"],
});

export default function OfferRoute() {
  return <OfferPage />;
}
