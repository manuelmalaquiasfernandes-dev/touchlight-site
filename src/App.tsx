import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DemoSection } from './components/DemoSection';
import { DownloadSection } from './components/DownloadSection';
import { GuideSection } from './components/GuideSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-[#080a0f] text-[#f3f4f6] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <DemoSection />
        <DownloadSection />
        <GuideSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}
