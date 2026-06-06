import type { Metadata } from "next";
import { AboutMeExperience } from "../../components/AboutMeExperience";
import { CompanyLogoMarquee } from "../../components/CompanyLogoMarquee";
import { StatsCounters } from "../../components/StatsCounters";
import { TestimonialsCarousel } from "../../components/TestimonialsCarousel";
import { WorkProcessSection } from "../../components/WorkProcessSection";

export const metadata: Metadata = {
  title: "Acerca de mi",
  description:
    "Conoce el enfoque profesional de Alejandro Acosta en diseno, desarrollo web, estrategia digital y posicionamiento.",
  alternates: {
    canonical: "/acerca-de-mi"
  }
};

export default function AboutMePage() {
  return (
    <main>
      <AboutMeExperience />
      <CompanyLogoMarquee />
      <StatsCounters />
      <WorkProcessSection />
      <TestimonialsCarousel />
    </main>
  );
}
