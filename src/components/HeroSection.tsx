import { Suspense, lazy } from 'react';
import { prepareQuoteRequest } from '../utils/requestQuote';
import {
  ArrowDownRight,
  Box,
  Layers,
  RefreshCw,
  ShieldCheck,
  TabletSmartphone,
} from 'lucide-react';

const TouchLightGlbViewer = lazy(() =>
  import('./TouchLightGlbViewer').then((module) => ({
    default: module.TouchLightGlbViewer,
  }))
);

const HIGHLIGHTS = [
  {
    title: '2 Universos (1024 canais)',
    description:
      'Controlo DMX512 estável para moving heads, projetores LED, barras e efeitos de palco em simultâneo.',
    icon: Layers,
  },
  {
    title: 'Palco 3D Real',
    description:
      'Visualiza feixes, cores, gobos e cenas em tempo real com músicos, instrumentos, colunas, line arrays, truss e objetos de palco ajustáveis.',
    icon: Box,
  },
  {
    title: 'Controlo Multi-Toque em Tablet',
    description:
      'Opera a partir da plateia ou do palco ligando tablet ou telemóvel por Wi-Fi, Hotspot ou cabo USB-C.',
    icon: TabletSmartphone,
  },
  {
    title: 'Sem Mensalidades',
    description:
      'Software gratuito em modo 3D e Interface DMX e Visualizador 3D sem subscrições recorrentes.',
    icon: ShieldCheck,
  },
];

export function HeroSection() {
  return (
    <section
      id="inicio"
      className="relative pt-24 pb-16 sm:pt-30 sm:pb-22 lg:pt-36 lg:pb-28 border-b border-white/[0.08] bg-[linear-gradient(115deg,rgba(10,13,20,0.28),rgba(17,21,31,0.46)_53%,rgba(13,17,26,0.3))]"
    >
      {/* Brilho ambiente subtil em âmbar no topo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_45%_48%_at_26%_0%,rgba(245,158,11,0.12),transparent_72%),radial-gradient(ellipse_34%_44%_at_84%_12%,rgba(37,156,169,0.11),transparent_75%)]"
      />

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Bloco Principal: Texto à esquerda + Capa estática / Visualizador 3D lazy à direita */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs sm:text-[13px] font-medium text-[#f59e0b] tracking-wide tabular-nums leading-relaxed mb-4 sm:mb-5">
              2 Universos DMX512{' '}
              <span className="text-neutral-600 mx-1.5" aria-hidden="true">
                ·
              </span>{' '}
              1024 Canais{' '}
              <span className="text-neutral-600 mx-1.5" aria-hidden="true">
                ·
              </span>{' '}
              Visualizador 3D Integrado
            </p>

            <h1 className="text-[clamp(2rem,4.3vw,3.45rem)] font-bold text-white tracking-[-0.028em] leading-[1.08] text-balance">
              Iluminação DMX profissional em PC e Tablet, sem mensalidades.
            </h1>

            <p className="mt-5 sm:mt-6 text-[15px] sm:text-[17px] text-neutral-300 leading-[1.65] max-w-[56ch]">
              O <span className="text-white font-medium">TouchLight</span> junta{' '}
              <span className="text-white font-medium">Interface DMX e Visualizador 3D</span> com
              controlo multi-toque para PC, tablet e telemóvel — simples de aprender, rápido em
              espetáculo, com palco 3D configurável e objetos de palco, pronto para 2 universos DMX512.
            </p>

            <div className="mt-7 sm:mt-9 flex flex-col items-start gap-3">
              <a
                href="#testar"
                className="w-full sm:w-[350px] inline-flex items-center justify-center gap-2 px-5 min-h-[42px] text-[15px] tracking-[0.035em] font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-md transition-colors text-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0f]"
              >
                Experimentar Interface Agora
                <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#download"
                className="w-full sm:w-[350px] inline-flex items-center justify-center px-5 min-h-[42px] text-[15px] tracking-[0.035em] font-medium text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] border border-[#f59e0b] rounded-md transition-colors text-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0f]"
              >
                Descarregar Software
                <ArrowDownRight className="w-4 h-4 shrink-0 ml-2" aria-hidden="true" />
              </a>

              <a
                href="#contacto"
                onClick={prepareQuoteRequest}
                className="w-full sm:w-[350px] inline-flex items-center justify-center px-5 min-h-[42px] text-[15px] tracking-[0.035em] font-medium text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] border border-[#f59e0b] rounded-md transition-colors text-center whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a0f]"
              >
                Pedir orçamento <ArrowDownRight className="w-4 h-4 shrink-0 ml-2" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex min-w-0">
            <Suspense
              fallback={
                <div className="relative w-full h-full min-h-[340px] sm:min-h-[390px] lg:min-h-[440px] rounded-xl overflow-hidden border border-white/[0.09] bg-[#0b0f17] flex flex-col items-center justify-center p-6 text-center">
                  <RefreshCw
                    className="w-5 h-5 text-[#f59e0b] animate-spin mb-3"
                    aria-hidden="true"
                  />
                  <p className="text-xs sm:text-sm text-neutral-300">
                    A carregar visualizador 3D…
                  </p>
                </div>
              }
            >
              <TouchLightGlbViewer />
            </Suspense>
          </div>
        </div>

        {/* 4 Cartões de Destaque em Grelha Responsiva */}
        <div className="mt-12 sm:mt-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HIGHLIGHTS.map((item, index) => {
            const Icon = item.icon;
            const accents = [
              'border-t-2 border-t-amber-400/75 bg-[linear-gradient(145deg,rgba(38,30,18,0.62),rgba(15,19,27,0.93)_58%)]',
              'border-t-2 border-t-cyan-400/65 bg-[linear-gradient(145deg,rgba(14,36,43,0.68),rgba(15,19,27,0.93)_58%)]',
              'border-t-2 border-t-violet-400/65 bg-[linear-gradient(145deg,rgba(34,25,48,0.68),rgba(15,19,27,0.93)_58%)]',
              'border-t-2 border-t-emerald-400/55 bg-[linear-gradient(145deg,rgba(19,38,33,0.62),rgba(15,19,27,0.93)_58%)]',
            ];
            const iconColors = ['text-amber-300', 'text-cyan-300', 'text-violet-300', 'text-emerald-300'];
            return (
              <article
                key={item.title}
                className={`${accents[index]} border-x border-b border-white/[0.09] rounded-xl p-5 sm:p-6 flex flex-col justify-between transition-colors hover:border-white/[0.2]`}
              >
                <div>
                  <Icon className={`w-5 h-5 ${iconColors[index]} mb-3.5 sm:mb-4`} aria-hidden="true" />
                  <h2 className="text-[15px] font-semibold text-white leading-snug tabular-nums">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-sm text-neutral-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}



