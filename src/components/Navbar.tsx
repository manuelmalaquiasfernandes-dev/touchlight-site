import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { prepareQuoteRequest } from '../utils/requestQuote';

interface NavItem {
  id: string;
  label: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'testar', label: 'Testar Software' },
  { id: 'download', label: 'Download' },
  { id: 'contacto', label: 'Pedir orçamento' },
];

export function Navbar() {
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    if (sections.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
      const current = atBottom && window.scrollY > 0
        ? sections[sections.length - 1]
        : sections.reduce((last, section) => section.getBoundingClientRect().top <= 96 ? section : last, sections[0]);
      setActiveSection(current.id);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const handleNavClick = (id?: string) => {
    setMobileMenuOpen(false);
    if (id) setActiveSection(id);
    if (id === 'contacto') prepareQuoteRequest();
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#080a0f]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zona 1: Logótipo de elemento único em Pacifico */}
        <a
          href="#inicio"
          onClick={() => handleNavClick('inicio')}
          className="font-logo text-2xl sm:text-[1.7rem] leading-none text-[#f59e0b] hover:text-[#fbbf24] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
          aria-label="TouchLight — Voltar ao início"
        >
          TouchLight
        </a>

        {/* Zona 2: 4 ligações de navegação limpas em linha única */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 lg:gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded ${
                  isActive
                    ? 'text-white'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#f59e0b] transition-opacity duration-200 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zona 3: 1 ação principal (+ botão de menu em telemóvel e tablet pequeno) */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <a
            href="#testar"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 min-h-[40px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0f]"
          >
            Experimentar Agora
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-neutral-300 hover:text-white hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Menu móvel / tablet */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navegação móvel"
          className="md:hidden border-t border-white/[0.08] bg-[#0b0e15] px-4 sm:px-6 py-4"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3.5 min-h-[44px] flex items-center rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-white/[0.06] text-white'
                      : 'text-neutral-300 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href="#testar"
              onClick={() => handleNavClick('testar')}
              className="mt-2 inline-flex items-center justify-center px-4 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors"
            >
              Experimentar Agora
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
