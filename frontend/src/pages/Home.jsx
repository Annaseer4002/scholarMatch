import Navbar from "../components/Navbar.jsx";
import Hero from "../components/Hero.jsx";
import Stats from "../components/Stats.jsx";
import HowItWorks from "../components/HowItWorks.jsx";
import MatchingSection from "../components/MatchingSection.jsx";
import Features from "../components/Features.jsx";
import Categories from "../components/Categories.jsx";
import FeaturedScholarships from "../components/FeaturedScholarships.jsx";
import CTA from "../components/CTA.jsx";
import Footer from "../components/Footer.jsx";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-blue-900 selection:text-white">
      <Navbar />

      <main>
        <Hero />
        <Stats />
        <HowItWorks />
        <MatchingSection />
        <Features />
        <Categories />
        <FeaturedScholarships />
        <CTA />
      </main>

      <Footer />
    </div>
  );
}