import AboutSection from "@/components/About";
import ContactSection from "@/components/Contact";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import SetupGuideSection from "@/components/SetupGuide";

export default function Home() {
  return (
    <div>
      <Navbar/>
      <Hero/>
      <AboutSection/>
      <SetupGuideSection/>
      <ContactSection/>
      <Footer/>
    </div>
  );
}