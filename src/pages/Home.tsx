import Hero from "../components/Hero";
import FeaturedRooms from "../components/FeaturedRooms";
import ExperienceCategories from "../components/ExperienceCategories";
import Features from "../components/Features";
import AboutSection from "../components/AboutSection";
import Map from "../components/Map";
import GuestsGlobeSection from "../components/delight/GuestsGlobeSection";

export default function Home() {
  return (
    <div className="text-[#1a1a1a] bg-white">
      <Hero />
      <FeaturedRooms />
      <ExperienceCategories />
      <Features />
      <AboutSection />
      <GuestsGlobeSection />
      <Map />
    </div>
  );
}
