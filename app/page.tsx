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
import AgentsLive from "@/components/home/AgentsLive";
import FestiveSection from "@/components/festive/FestiveSection";

const META = {
  path: "/",
  title: "AI Agents, Websites & Branding in South Africa | Nuuhaven",
  description: "Nuuhaven builds AI agents, AI apps and custom websites for South African businesses, plus branding and company profiles. Book a free AI discovery call.",
  shareTitle: "Nuuhaven: AI agents, websites and brands for South African businesses",
  shareDescription: "AI agents that post on your LinkedIn, run your social media, answer customers and chase leads, plus websites from R3,500. Watch the agents at work.",
  image: "home",
  imageAlt: "Nuuhaven: your digital haven for business",
};
export const metadata = pageMeta(META);

export default function Home() {
  return (
    <>
      <JsonLd data={pageGraph({ name: META.title, description: META.description, image: META.image, path: "/" })} />
      <HeroSection />
      {/* 1. Show it: AI agents working */}
      <AgentsLive />
      <LiveMetricsTicker />
      {/* 2. Everything we build: AI first, then websites, brand and marketing */}
      <ServicesSection />
      {/* 3. Proof */}
      <SelectedWork />
      <TestimonialsSection />
      {/* 4. How it fits together, and why us */}
      <EcosystemVisualizer />
      <WhyNuuhaven />
      {/* 5. Reasons to start now */}
      <FestiveSection />
      <ToolsTeaser />
      <WhatWeDo />
      <DiscoveryCTA />
    </>
  );
}
