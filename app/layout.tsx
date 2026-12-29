import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { pageMeta, GOOGLE_SITE_VERIFICATION, BING_SITE_VERIFICATION } from "@/lib/seo";
import { LIGHT_MODE_ENABLED } from "@/lib/theme";
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import LenisProvider from "@/components/layout/LenisProvider";
import QuantumCursor from "@/components/ui/QuantumCursor";
import NeuralMesh from "@/components/ui/NeuralMesh";
import LoadingScreen from "@/components/ui/LoadingScreen";
import FloatingActions from "@/components/ui/FloatingActions";
import LimeChips from "@/components/ui/LimeChips";
import ScrollToTop from "@/components/layout/ScrollToTop";
import FestiveLayer from "@/components/festive/FestiveLayer";
import LiquidFX from "@/components/ui/LiquidFX";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const HOME = pageMeta({
  path: "/",
  title: "AI Agents, Websites & Branding in South Africa | Nuuhaven",
  description: "Nuuhaven builds AI agents, AI apps and custom websites for South African businesses, plus branding and company profiles. Book a free AI discovery call.",
  shareTitle: "Nuuhaven: brands and websites that make your business look established",
  shareDescription: "Brand identity, websites, company profiles and marketing for South African businesses. Websites from R3,500. See 10 live client projects.",
  image: "home",
  imageAlt: "Nuuhaven: your digital haven for business",
});

export const metadata: Metadata = {
  ...HOME,
  authors: [{ name: "Nuuhaven" }],
  creator: "Nuuhaven",
  metadataBase: new URL("https://nuuhaven.com"),
  verification: {
    ...(GOOGLE_SITE_VERIFICATION ? { google: GOOGLE_SITE_VERIFICATION } : {}),
    ...(BING_SITE_VERIFICATION ? { other: { "msvalidate.01": BING_SITE_VERIFICATION } } : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-ZA" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: LIGHT_MODE_ENABLED
              ? `try{if(localStorage.getItem("nuu-theme")==="light")document.documentElement.dataset.theme="light"}catch(e){}`
              : `delete document.documentElement.dataset.theme`,
          }}
        />
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-NXCMVN41T3"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-NXCMVN41T3');
          `}
        </Script>
      </head>
      <body className="min-h-full flex flex-col">
        <LoadingScreen />
        <NeuralMesh />
        <QuantumCursor />
        <LenisProvider>
          <ScrollToTop />
          <Nav />
          <main className="flex-1 relative z-10">{children}</main>
          <Footer />
        </LenisProvider>
        <FloatingActions />
        <LimeChips />
        <FestiveLayer />
        <LiquidFX />
      </body>
    </html>
  );
}
