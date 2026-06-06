import { JsonLd } from "../components/JsonLd";
import { HeroBanner } from "../components/HeroBanner";
import { HomeAboutSection } from "../components/HomeAboutSection";
import { LatestNewsSection } from "../components/LatestNewsSection";
import { PageScrollAnimations } from "../components/PageScrollAnimations";
import { RealizedProjectsShowcase } from "../components/RealizedProjectsShowcase";
import { ServicesAccordion } from "../components/ServicesAccordion";
import { TestimonialsCarousel } from "../components/TestimonialsCarousel";
import { getPublishedPosts } from "../lib/blog";
import { siteConfig } from "../lib/site";
import { StatsCounters } from "../components/StatsCounters";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const latestPosts = await getPublishedPosts(3);

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: siteConfig.name,
          url: siteConfig.url,
          description: siteConfig.description
        }}
      />
      <PageScrollAnimations />
      <HeroBanner />
      <StatsCounters />
      <ServicesAccordion />
      <RealizedProjectsShowcase />
      <TestimonialsCarousel />
      <HomeAboutSection />
      <LatestNewsSection posts={latestPosts} />
    </main>
  );
}
