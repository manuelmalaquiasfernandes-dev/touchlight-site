import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize2, Minimize2 } from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';

export function DemoSection() {
  const windowRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === windowRef.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    const target = windowRef.current;
    if (!target) return;

    try {
      if (document.fullscreenElement === target) {
        await document.exitFullscreen();
      } else if (target.requestFullscreen) {
        await target.requestFullscreen();
      }
    } catch {
      // Ignora caso o navegador restrinja a Fullscreen API
    }
  };

  return (
    <section
      id="testar"
      className="py-16 sm:py-22 lg:py-28 border-b border-white/[0.06]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-8 sm:mb-10">
          <p className="text-xs font-medium text-[#f59e0b] tracking-wide mb-3">
            01. Testar Software
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-[-0.02em] leading-[1.15] text-balance">
            Experimente a interface real em modo demonstração 3D
          </h2>
          <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-neutral-300 leading-relaxed">
            Explore os faders, cenas e o palco 3D diretamente nesta janela no PC, tablet ou
            telemóvel. Para mais área útil, abra em ecrã inteiro ou num novo separador.
          </p>
        </div>

        {/* Moldura estilizada tipo janela de aplicação */}
        <div
          ref={windowRef}
          className={`bg-[#0d1118] border border-white/[0.11] overflow-hidden flex flex-col ${
            isFullscreen ? 'rounded-none w-screen h-screen' : 'rounded-xl'
          }`}
        >
          {/* Barra superior da janela — adaptada a telemóvel, tablet e PC */}
          <div className="px-3.5 py-3 sm:px-5 sm:py-0 sm:h-13 bg-[#121722] border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-neutral-200 truncate">
                TouchLight — Modo Demonstração 3D
              </span>
            </div>

            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-neutral-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                {isFullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Sair
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Ecrã Inteiro
                  </>
                )}
              </button>

              <a
                href={TOUCHLIGHT_CONFIG.demoAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-neutral-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Novo Separador</span>
                <span className="hidden sm:inline">Abrir em Novo Separador</span>
              </a>
            </div>
          </div>

          {/* Iframe direto para a versão web mais recente sem ecrãs nem avisos intermédios */}
          <div
            className={`relative w-full bg-[#080a0f] ${
              isFullscreen
                ? 'flex-1 min-h-0'
                : 'h-[58vh] min-h-[380px] sm:h-[64vh] sm:min-h-[480px] lg:h-[68vh] max-h-[800px]'
            }`}
          >
            <iframe
              src={TOUCHLIGHT_CONFIG.demoAppUrl}
              title="TouchLight — Interface DMX e Visualizador 3D"
              className="w-full h-full border-0 bg-[#080a0f]"
              allow="fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
