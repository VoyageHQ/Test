import {
  CaseStudies,
  FeatureGrid,
  FinalCTA,
  Hero,
  LogoCloud,
  RecentlyShipped,
  StatsBand,
} from "@/components/marketing/home-sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <LogoCloud />
      <FeatureGrid />
      <CaseStudies />
      <RecentlyShipped />
      <StatsBand />
      <FinalCTA />
    </>
  );
}
