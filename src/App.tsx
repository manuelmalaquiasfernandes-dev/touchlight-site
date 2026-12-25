import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DemoSection } from './components/DemoSection';
import { DownloadSection } from './components/DownloadSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

const StageModelsSection = lazy(() => import('./components/StageModelsSection').then((module) => ({ default: module.StageModelsSection })));

function StageModelsSlot() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '300px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return <div id="modelos-palco" ref={ref}>
    {visible ? <Suspense fallback={<div className="min-h-64" aria-label="A carregar galeria 3D" />}><StageModelsSection /></Suspense> : <div className="min-h-64" />}
  </div>;
}

export default function App() {
  return (
    <div className="min-h-screen bg-transparent text-[#f3f4f6] flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <DemoSection />
        <StageModelsSlot />
        <DownloadSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
}

