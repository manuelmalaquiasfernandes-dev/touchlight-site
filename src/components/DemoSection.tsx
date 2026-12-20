import { useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, Maximize2, Minimize2, RefreshCw, Info, Play } from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';

type DemoAvailability = 'checking' | 'available' | 'missing';

export function DemoSection() {
  const isExternalDemo = /^https?:\/\//i.test(TOUCHLIGHT_CONFIG.demoAppUrl);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [availability, setAvailability] = useState<DemoAvailability>(
    isExternalDemo ? 'available' : 'checking'
  );
  const [forceIframe, setForceIframe] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const checkDemoAvailability = useCallback(async () => {
    if (isExternalDemo) {
      setAvailability('available');
      return;
    }

    setAvailability('checking');
    try {
      const response = await fetch(TOUCHLIGHT_CONFIG.demoAppCheckUrl, {
        method: 'GET',
        cache: 'no-store',
      });

      if (!response.ok) {
        setAvailability('missing');
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      const text = await response.text();

      // Impede loop infinito caso o servidor de desenvolvimento devolva o index.html principal como fallback SPA
      const isMarketingFallback = text.includes('data-touchlight-site="marketing"');
      const looksLikeHtml = contentType.includes('text/html') || text.trimStart().startsWith('<');

      if (!looksLikeHtml || isMarketingFallback) {
        setAvailability('missing');
        return;
      }

      setAvailability('available');
    } catch {
      setAvailability('missing');
    }
  }, []);

  useEffect(() => {
    void checkDemoAvailability();
  }, [checkDemoAvailability]);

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
      // Ignora caso o ambiente restrinja a Fullscreen API
    }
  };

  const showIframe = availability === 'available' || forceIframe;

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
            Experimente a consola real em modo demonstração 3D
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

          {/* Área de conteúdo da janela */}
          <div
            className={`relative w-full bg-[#080a0f] ${
              isFullscreen
                ? 'flex-1 min-h-0'
                : 'h-[58vh] min-h-[380px] sm:h-[64vh] sm:min-h-[480px] lg:h-[68vh] max-h-[800px]'
            }`}
          >
            {showIframe ? (
              <iframe
                key={iframeKey}
                src={TOUCHLIGHT_CONFIG.demoAppUrl}
                title="TouchLight — Consola DMX512 e Visualizador 3D"
                className="w-full h-full border-0 bg-[#080a0f]"
                allow="fullscreen"
              />
            ) : availability === 'checking' ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 text-center">
                <RefreshCw className="w-6 h-6 text-[#f59e0b] animate-spin mb-3" aria-hidden="true" />
                <p className="text-sm text-neutral-300">
                  A verificar a disponibilidade do TouchLight em modo demonstração...
                </p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 sm:p-12 text-center bg-[radial-gradient(ellipse_70%_55%_at_50%_40%,rgba(245,158,11,0.06),transparent_70%)]">
                <span className="font-logo text-3xl sm:text-4xl text-[#f59e0b] mb-3 sm:mb-4">
                  TouchLight
                </span>
                <h3 className="text-base sm:text-xl font-semibold text-white">
                  Janela pronta para o build do software
                </h3>
                <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-lg leading-relaxed">
                  O ficheiro{' '}
                  <code className="text-neutral-200 font-mono text-[12px] sm:text-[13px] bg-white/[0.06] px-1.5 py-0.5 rounded">
                    ./app/index.html
                  </code>{' '}
                  ainda não está presente nesta pré-visualização local. Assim que colocar a pasta{' '}
                  <code className="text-neutral-200 font-mono text-[12px] sm:text-[13px] bg-white/[0.06] px-1.5 py-0.5 rounded">
                    app/
                  </code>{' '}
                  junto ao website (ex.: Netlify Drop ou GitHub Pages), a consola 3D carrega
                  automaticamente aqui.
                </p>

                <div className="mt-6 w-full sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => void checkDemoAvailability()}
                    className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Verificar Novamente
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setForceIframe(true);
                      setIframeKey((k) => k + 1);
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] text-sm font-medium text-neutral-200 bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.1] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Play className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Carregar Iframe Mesmo Assim
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Aviso discreto abaixo da janela */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
          <p className="inline-flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-neutral-500 shrink-0 mt-0.5" aria-hidden="true" />
            {isExternalDemo ? (
              <span>
                Consola TouchLight a correr em modo demonstração 3D (
                <a
                  href={TOUCHLIGHT_CONFIG.demoAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-300 hover:text-[#f59e0b] underline underline-offset-2 break-all transition-colors"
                >
                  {TOUCHLIGHT_CONFIG.demoAppUrl}
                </a>
                ). Para melhor conforto em telemóvel ou tablet, utilize «Ecrã Inteiro» ou «Abrir em
                Novo Separador».
              </span>
            ) : (
              <span>
                Em pré-visualização local sem o ficheiro{' '}
                <span className="text-neutral-300 font-mono">./app/index.html</span>, a janela
                apresenta o aviso acima. Em produção, a consola abre diretamente em{' '}
                <span className="text-neutral-300 font-mono break-all">
                  {TOUCHLIGHT_CONFIG.demoAppUrl}
                </span>
                .
              </span>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
