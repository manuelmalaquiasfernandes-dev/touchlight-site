import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DemoSection } from './components/DemoSection';
import { DownloadSection } from './components/DownloadSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export default function App() {
  const [prefillMessage, setPrefillMessage] = useState('');
  const [prefillToken, setPrefillToken] = useState(0);

  const navigateToContactWithMessage = (text: string) => {
    setPrefillMessage(text);
    setPrefillToken((t) => t + 1);
    const contactEl = document.getElementById('contacto');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#080a0f] text-[#f3f4f6] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection
          onRequestQuote={() =>
            navigateToContactWithMessage(
              'Olá, gostaria de pedir um orçamento para a interface DMX512 USB-C do TouchLight.'
            )
          }
        />
        <DemoSection />
        <DownloadSection onRequestAccess={navigateToContactWithMessage} />
        <ContactSection prefillMessage={prefillMessage} prefillToken={prefillToken} />
      </main>
      <Footer />
    </div>
  );
}
