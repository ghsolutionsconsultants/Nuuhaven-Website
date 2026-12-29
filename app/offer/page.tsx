import { pageMeta, pageGraph, SITE, ORG_REF } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { CAMPAIGN, festivePrice } from "@/lib/campaign";
import { PRODUCTS } from "@/lib/pricing";
import OfferPage from "@/components/festive/OfferPage";

// The festive price list exactly as the page shows it: festive prices, valid to the campaign's end.
const CATALOG = {
  "@type": "OfferCatalog",
  "@id": `${SITE}/offer#catalog`,
  name: `${CAMPAIGN.name} festive price list`,
  itemListElement: PRODUCTS.map((p) => ({
    "@type": "Offer",
    url: `${SITE}/offer`,
    itemOffered: { "@type": "Service", name: p.label, description: p.subLabel, provider: ORG_REF, areaServed: { "@type": "Country", name: "South Africa" } },
    priceCurrency: "ZAR",
    ...(p.min === p.max ? { price: festivePrice(p.min) } : {}),
    priceSpecification: {
      "@type": p.monthly ? "UnitPriceSpecification" : "PriceSpecification",
      priceCurrency: "ZAR",
      minPrice: festivePrice(p.min),
      maxPrice: festivePrice(p.max),
      ...(p.monthly ? { unitText: "per month" } : {}),
    },
    validThrough: CAMPAIGN.ends,
    seller: ORG_REF,
  })),
};

const META = {
  path: CAMPAIGN.href,
  title: "Website Special 2027: 10% Off + Free Hosting | Nuuhaven",
  description: `New business in 2027? Get 10% off every Nuuhaven product, plus free hosting and a free domain for 12 months. Websites from R3,150. Ends ${CAMPAIGN.endsLabel}.`,
  shareTitle: "Starting a business in 2027? 10% off + a free year of hosting & domain",
  shareDescription: `Nuuhaven's ${CAMPAIGN.name} festive special: 10% off brand, websites, profiles and marketing, plus free hosting and a domain for your first year. Ends ${CAMPAIGN.endsLabel}.`,
  image: "offer",
  imageAlt: `${CAMPAIGN.name} offer: 10% off every product, free hosting and domain for 1 year`,
};
export const metadata = pageMeta(META);

export default function OfferRoute() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: CAMPAIGN.href, crumb: `${CAMPAIGN.name} offer`, mainEntity: { "@id": `${SITE}/offer#catalog` }, extra: [CATALOG] })} />
      <OfferPage />
    </>
  );
}
