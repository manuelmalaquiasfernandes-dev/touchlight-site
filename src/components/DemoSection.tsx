import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize2, Minimize2, Play } from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';

export function DemoSection() {
  const windowRef = useRef<HTMLDivElement | null>(null);
  const [isDemoStarted, setIsDemoStarted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [supportsFullscreen, setSupportsFullscreen] = useState(false);

  useEffect(() => {
    const canFullscreen =
      typeof document !== 'undefined' &&
      Boolean(document.fullscreenEnabled) &&
      typeof HTMLElement !== 'undefined' &&
      typeof HTMLElement.prototype.requestFullscreen === 'function';
    setSupportsFullscreen(canFullscreen);

    if (!canFullscreen) return;

    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === windowRef.current);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!supportsFullscreen) return;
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
            Experimenta a interface real em modo demonstração 3D
          </h2>
          <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-neutral-300 leading-relaxed">
            Explora os faders, cenas e o palco 3D diretamente nesta janela. Adiciona elementos ao cenário, como truss, estrados, músicos com instrumentos, microfones, colunas e monitores.{' '}
            {supportsFullscreen
              ? 'Para mais área útil, abre em ecrã inteiro ou num novo separador.'
              : 'Para mais área útil, abre num novo separador.'}
          </p>
          <a href="#modelos-palco" className="mt-4 inline-flex text-sm font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-amber-400">
            Ver os instrumentos 3D incluídos
          </a>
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

            <div
              className={`${
                supportsFullscreen && isDemoStarted ? 'grid grid-cols-2' : 'flex'
              } sm:flex sm:items-center gap-2 shrink-0`}
            >
              {supportsFullscreen && isDemoStarted && (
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
              )}

              <a
                href={TOUCHLIGHT_CONFIG.demoAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] sm:min-h-0 sm:py-1.5 text-xs font-medium text-neutral-200 bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.09] rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Abrir em Novo Separador</span>
                <span className="hidden sm:inline">Abrir em Novo Separador</span>
              </a>
            </div>
          </div>

          {/* Capa leve sob clique (não monta iframe nem WebGL no arranque) */}
          <div
            className={`relative w-full bg-[#080a0f] ${
              isFullscreen
                ? 'flex-1 min-h-0'
                : 'h-[58vh] min-h-[380px] sm:h-[64vh] sm:min-h-[480px] lg:h-[68vh] max-h-[800px]'
            }`}
          >
            {isDemoStarted ? (
              <iframe
                src={TOUCHLIGHT_CONFIG.demoAppUrl}
                title="TouchLight — Interface DMX e Visualizador 3D"
                className="w-full h-full border-0 bg-[#080a0f]"
                allow="fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className="relative w-full h-full flex flex-col items-center justify-center p-6 sm:p-10 text-center overflow-hidden bg-[radial-gradient(ellipse_65%_55%_at_50%_42%,rgba(245,158,11,0.08),transparent_72%)]">
                <div className="relative z-10 max-w-md flex flex-col items-center">
                  <h3 className="text-lg sm:text-2xl font-semibold text-white tracking-[-0.015em]">
                    Demonstração interativa no navegador
                  </h3>
                  <p className="mt-2.5 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                    Carrega a interface TouchLight com palco 3D em tempo real (requer WebGL 2) sem
                    instalar nada nem criar conta.
                  </p>
                  <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setIsDemoStarted(true)}
                      className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0f]"
                    >
                      <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                      Iniciar demonstração
                    </button>
                    <a
                      href={TOUCHLIGHT_CONFIG.demoAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[46px] text-sm font-medium text-neutral-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.11] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                    >
                      <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                      Abrir em novo separador
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
