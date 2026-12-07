import Hero from "../components/Hero";
import FeaturedRooms from "../components/FeaturedRooms";
import ExperienceCategories from "../components/ExperienceCategories";
import Features from "../components/Features";
import AboutSection from "../components/AboutSection";
import Map from "../components/Map";
import CTABanner from "../components/CTABanner";

export default function Home() {
  return (
    <div className="text-[#1a1a1a] bg-white">
      {/* Dark → Wave → White → Wave → Dark → Wave → White → Wave → Dark → Wave → White → Wave → Dark → Wave → White Footer */}
      <Hero />
      <FeaturedRooms />
      <ExperienceCategories />
      <Features />
      <AboutSection />
      <Map />
      <CTABanner />
    </div>
  );
}
