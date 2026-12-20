import { createFileRoute } from "@tanstack/react-router";

import { ChatSection } from "@/components/landing/ChatSection";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Intro } from "@/components/landing/Intro";
import { Pricing } from "@/components/landing/Pricing";
import { Showcase } from "@/components/landing/Showcase";
import { PLATFORM_NAME, site } from "@/config/site";

const title = `${PLATFORM_NAME} · Crie a sua vitrine digital`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: site.description },
      { property: "og:title", content: title },
      { property: "og:description", content: site.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

/** Fase 1: landing page pública. As próximas fases acrescentam novas rotas em src/routes. */
function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Intro />
        <HowItWorks />
        <Features />
        <ChatSection />
        <Showcase />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
