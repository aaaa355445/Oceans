import Hero from "@/components/home/Hero";
import LogoWall from "@/components/home/LogoWall";
import WhatIsOceans from "@/components/home/WhatIsOceans";
import Testimonials from "@/components/home/Testimonials";
import Exclusivity from "@/components/home/Exclusivity";
import Eligibility from "@/components/home/Eligibility";
import Membership from "@/components/home/Membership";
import CoFounders from "@/components/home/CoFounders";
import OceansVideo from "@/components/home/OceansVideo";
import TeamGrid from "@/components/home/TeamGrid";

export default function Home() {
  return (
    <main data-testid="page-home">
      <Hero />
      <WhatIsOceans />
      <LogoWall />
      <Exclusivity />
      <Eligibility />
      <Testimonials />
      <Membership />
      <CoFounders />
      <OceansVideo />
      <TeamGrid />
    </main>
  );
}
