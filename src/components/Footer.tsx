import { TOUCHLIGHT_CONFIG } from '../config';
import { prepareQuoteRequest } from '../utils/requestQuote';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/[0.07] py-10 bg-[#080a0f]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
          <a
            href="#inicio"
            className="font-logo text-xl text-[#f59e0b] hover:text-[#fbbf24] transition-colors whitespace-nowrap"
          >
            TouchLight
          </a>
          <p className="text-xs text-neutral-500">
            {TOUCHLIGHT_CONFIG.publisherName} · Interface DMX e Visualizador 3D · © {year}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400">
          <a href="#inicio" className="hover:text-white transition-colors">
            Início
          </a>
          <a href="#testar" className="hover:text-white transition-colors">
            Testar Software
          </a>
          <a href="#download" className="hover:text-white transition-colors">
            Download
          </a>
          <a href="/creditos-modelos.html" className="hover:text-white transition-colors">
            Créditos dos modelos 3D
          </a>
          <a
            href={TOUCHLIGHT_CONFIG.releasesPageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white transition-colors"
          >
            GitHub Releases
          </a>
          <a href="#contacto" onClick={prepareQuoteRequest} className="hover:text-white transition-colors">
            Pedir orçamento
          </a>
          <a
            href={`mailto:${TOUCHLIGHT_CONFIG.email}`}
            className="text-neutral-300 hover:text-[#f59e0b] transition-colors"
          >
            {TOUCHLIGHT_CONFIG.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
