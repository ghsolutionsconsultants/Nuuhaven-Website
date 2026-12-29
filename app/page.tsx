import { pageMeta, pageGraph } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import HeroSection from "@/components/hero/HeroSection";
import LiveMetricsTicker from "@/components/widgets/LiveMetricsTicker";
import ToolsTeaser from "@/components/home/ToolsTeaser";
import EcosystemVisualizer from "@/components/widgets/EcosystemVisualizer";
import WhyNuuhaven from "@/components/home/WhyNuuhaven";
import SelectedWork from "@/components/home/SelectedWork";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import ServicesSection from "@/components/home/ServicesSection";
import DiscoveryCTA from "@/components/home/DiscoveryCTA";
import WhatWeDo from "@/components/home/WhatWeDo";
import AISpotlight from "@/components/home/AISpotlight";
import FestiveSection from "@/components/festive/FestiveSection";

const META = {
  path: "/",
  title: "AI Agents, Websites & Branding in South Africa | Nuuhaven",
  description: "Nuuhaven builds AI agents, AI apps and custom websites for South African businesses, plus branding and company profiles. Book a free AI discovery call.",
  shareTitle: "Nuuhaven: brands and websites that make your business look established",
  shareDescription: "Brand identity, websites, company profiles and marketing for South African businesses. Websites from R3,500. See 10 live client projects.",
  image: "home",
  imageAlt: "Nuuhaven: your digital haven for business",
};
export const metadata = pageMeta(META);

export default function Home() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/" })} />
      <HeroSection />
      <AISpotlight />
      <FestiveSection />
      <LiveMetricsTicker />
      <ToolsTeaser />
      <EcosystemVisualizer />
      <WhyNuuhaven />
      <SelectedWork />
      <TestimonialsSection />
      <ServicesSection />
      <WhatWeDo />
      <DiscoveryCTA />
    </>
  );
}
