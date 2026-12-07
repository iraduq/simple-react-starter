import Hero from "../components/Hero";
import FeaturedRooms from "../components/FeaturedRooms";
import ExperienceCategories from "../components/ExperienceCategories";
import AboutSection from "../components/AboutSection";
import Features from "../components/Features";
import Map from "../components/Map";
import CTABanner from "../components/CTABanner";

export default function Home() {
  return (
    <div className="text-[#1a1a1a] bg-white">
      <Hero />
      <FeaturedRooms />
      <ExperienceCategories />
      <AboutSection />
      <Features />
      <Map />
      <CTABanner />
    </div>
  );
}
