import { pageMeta } from "@/lib/seo";
import HeroSection from "@/components/hero/HeroSection";
import LiveMetricsTicker from "@/components/widgets/LiveMetricsTicker";
import ToolsTeaser from "@/components/home/ToolsTeaser";
import EcosystemVisualizer from "@/components/widgets/EcosystemVisualizer";
import WhyNuuhaven from "@/components/home/WhyNuuhaven";
import SelectedWork from "@/components/home/SelectedWork";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import ServicesSection from "@/components/home/ServicesSection";
import DiscoveryCTA from "@/components/home/DiscoveryCTA";
import FestiveSection from "@/components/festive/FestiveSection";

export const metadata = pageMeta({
  path: "/",
  title: "Nuuhaven | Your Digital Haven For Business",
  description: "Nuuhaven helps South African businesses establish professional brand identities, websites, company profiles and marketing assets. Websites from R3,500. 10 live client projects. Based in Johannesburg.",
  shareTitle: "Nuuhaven: brands and websites that make your business look established",
  shareDescription: "Brand identity, websites, company profiles and marketing for South African businesses. Websites from R3,500. See 10 live client projects.",
  image: "home",
  imageAlt: "Nuuhaven: your digital haven for business",
});

export default function Home() {
  return (
    <>
      <HeroSection />
      <FestiveSection />
      <LiveMetricsTicker />
      <ToolsTeaser />
      <EcosystemVisualizer />
      <WhyNuuhaven />
      <SelectedWork />
      <TestimonialsSection />
      <ServicesSection />
      <DiscoveryCTA />
    </>
  );
}
