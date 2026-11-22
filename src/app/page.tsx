import AboutSection from "@/components/AboutSection";
import AppointmentCTA from "@/components/AppointmentCTA";
import CategoriesSection from "@/components/CategoriesSection";
import HeroSection from "@/components/HeroSection";
import OperatingHoursSection from "@/components/OperatingHoursSection";

export default function Home() {
  return (
    <>
      <HeroSection />
      <AboutSection />
      <CategoriesSection />
      <OperatingHoursSection />
      <AppointmentCTA />
    </>
  );
}
