import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DemoSection } from './components/DemoSection';
import { StageLibrarySection } from './components/StageLibrarySection';
import { DownloadSection } from './components/DownloadSection';
import { DmxOutputsSection } from './components/DmxOutputsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-transparent text-[#f3f4f6] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <DemoSection />
        <StageLibrarySection />
        <DmxOutputsSection />
        <DownloadSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

