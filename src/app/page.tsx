import { Hero } from "@/components/landing/hero";
import { WaysBento } from "@/components/landing/ways-bento";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Trending } from "@/components/landing/trending";
import { Impact } from "@/components/landing/impact";
import { FinalCTA, Testimonials } from "@/components/landing/testimonials-cta";

export default function Home() {
  return (
    <>
      <Hero />
      <WaysBento />
      <HowItWorks />
      <Trending />
      <Impact />
      <Testimonials />
      <FinalCTA />
    </>
  );
}
