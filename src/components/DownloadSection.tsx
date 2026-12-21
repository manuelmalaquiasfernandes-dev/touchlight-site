import { useState } from 'react';
import {
  Download,
  Monitor,
  Laptop,
  TabletSmartphone,
  Smartphone,
  QrCode,
  Usb,
  AlertCircle,
  ExternalLink,
  Share,
  ArrowRight,
} from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';
import touchlightSetupImg from '../assets/images/touchlight_setup_clean_1797781471521.jpg';

interface DownloadSectionProps {
  onRequestAccess: (prefillMessage: string) => void;
}

export function DownloadSection({ onRequestAccess }: DownloadSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="download"
      className="py-16 sm:py-22 lg:py-28 border-b border-white/[0.06]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 sm:mb-12">
          <p className="text-xs font-medium text-[#f59e0b] tracking-wide mb-3">
            02. Download
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-white tracking-[-0.02em] leading-[1.15] text-balance">
            Gratuito em Modo 3D para todas as plataformas
          </h2>
          <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-neutral-300 leading-relaxed">
            Descarregue diretamente a versão mais recente, sem registo nem subscrições. Crie o mapa
            de projetores e programe espetáculos no visualizador 3D gratuitamente — para saída física
            DMX512 ao palco, basta ligar a interface USB-C.
          </p>
        </div>

        {/* Grelha 2×2 de Plataformas: Windows, Android/Tablet, macOS e iPhone/iPad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {/* Cartão 1: Windows 10 / 11 (.exe) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Monitor className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400">
                  Windows 10 / 11 · 64-bit · .exe
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Windows
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Executável direto <span className="text-white font-medium">TouchLight.exe</span> com
                consola de 2 universos DMX512, visualizador 3D integrado e ligação imediata a
                tablets e telemóveis por QR Code (Wi-Fi, Hotspot ou USB-C).
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                <a
                  href={TOUCHLIGHT_CONFIG.windowsDownloadUrl}
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Descarregar TouchLight.exe
                </a>

                <span className="text-xs text-neutral-400 text-center sm:text-left">
                  Descarga direta · Última versão
                </span>
              </div>

              {/* Nota curta sobre Windows SmartScreen junto ao botão */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-neutral-400 leading-relaxed">
                  <span className="text-neutral-200 font-medium">Windows SmartScreen:</span> ao
                  abrir pela primeira vez, clique em{' '}
                  <span className="text-neutral-200">Mais informações</span> →{' '}
                  <span className="text-neutral-200">Executar mesmo assim</span>.
                </p>
              </div>
            </div>
          </article>

          {/* Cartão 2: Android / Tablet (.apk) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <TabletSmartphone className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400">
                  Android · Tablet &amp; Telemóvel · .apk
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Android / Tablet
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Aplicação autónoma <span className="text-white font-medium">TouchLight.apk</span>{' '}
                otimizada para ecrãs tácteis. Opere o espetáculo diretamente ou ligue ao PC em
                segundos:
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3">
                  <Usb className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Modo autónomo por USB-C:</span>{' '}
                    ligue a interface DMX512 diretamente ao tablet ou telemóvel Android sem portátil.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <QrCode className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Controlo remoto por QR Code:</span>{' '}
                    sincronize com o PC via Wi-Fi, Hotspot ou cabo USB-C.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
              <a
                href={TOUCHLIGHT_CONFIG.androidDownloadUrl}
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Descarregar TouchLight.apk
              </a>

              <span className="text-xs text-neutral-400 text-center sm:text-left">
                Descarga direta · Última versão
              </span>
            </div>
          </article>

          {/* Cartão 3: macOS (.dmg — Beta) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Laptop className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400">
                  macOS · .dmg <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>{' '}
                  <span className="text-[#f59e0b] font-medium">Beta</span>
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                macOS
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Instalador <span className="text-white font-medium">TouchLight.dmg</span> para Mac
                com consola DMX512 de 2 universos, visualizador 3D integrado e ligação multi-toque
                por QR Code a iPad, iPhone ou Android.
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
              <a
                href={TOUCHLIGHT_CONFIG.macosDownloadUrl}
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <Download className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                Descarregar TouchLight.dmg
              </a>

              <span className="text-xs text-neutral-400 text-center sm:text-left">
                Versão Beta · Em breve estável
              </span>
            </div>
          </article>

          {/* Cartão 4: iPhone / iPad (Web App) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Smartphone className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400">
                  iOS · iPadOS · Safari Web App
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                iPhone / iPad (Web App)
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                No iPhone e iPad o TouchLight funciona diretamente em modo{' '}
                <span className="text-white font-medium">Web App</span> em ecrã inteiro, sem
                precisar de ficheiros <span className="font-mono text-xs text-neutral-200">.apk</span>{' '}
                nem App Store — pronto para o modo 3D e controlo por QR Code com o PC.
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                <a
                  href={TOUCHLIGHT_CONFIG.webAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                  Abrir Web App
                </a>

                <span className="text-xs text-neutral-400 text-center sm:text-left">
                  Sempre atualizado · Sem instalação
                </span>
              </div>

              {/* Instrução curta para adicionar ao ecrã principal no Safari */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
                <Share
                  className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Abre no Safari e toca em{' '}
                  <span className="text-white font-medium">Partilhar</span> →{' '}
                  <span className="text-white font-medium">Adicionar ao Ecrã Principal</span>.
                </p>
              </div>
            </div>
          </article>
        </div>

        {/* Faixa de Hardware USB-C limpa: Tablet, Telemóvel e Interface DMX USB-C */}
        <div className="mt-5 sm:mt-6 bg-[#0f131b] border border-white/[0.08] rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:min-h-[220px] bg-[#0b0e15]">
            {!imgError ? (
              <img
                src={touchlightSetupImg}
                alt="Tablet, telemóvel e interface compacta DMX512 USB-C ligados por cabo USB-C"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full min-h-[220px] flex items-center justify-center p-6 text-center bg-gradient-to-br from-[#141925] to-[#080a0f]">
                <span className="text-sm text-neutral-400">Tablet, Telemóvel e Interface USB-C</span>
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#0f131b]/70 hidden lg:block"
            />
          </div>

          <div className="lg:col-span-7 p-5 sm:p-7 lg:p-8 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#f59e0b] mb-2">
              Ligação Direta ao Palco · Plug &amp; Play
            </p>
            <h3 className="text-lg sm:text-xl font-semibold text-white">
              Precisa de ligar os projetores reais via DMX512?
            </h3>
            <p className="mt-2.5 text-sm text-neutral-300 leading-relaxed max-w-[58ch]">
              A interface USB-C TouchLight ativa a saída física dos 2 universos DMX512 (1024 canais)
              no Windows, macOS ou Android, sem licenças anuais nem mensalidades.
            </p>
            <div className="mt-5">
              <button
                type="button"
                onClick={() =>
                  onRequestAccess(
                    'Olá, gostaria de pedir um orçamento para a interface DMX512 USB-C do TouchLight.'
                  )
                }
                className="inline-flex items-center gap-2 py-2 text-sm font-medium text-[#f59e0b] hover:text-[#fbbf24] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
              >
                Pedir orçamento da interface USB-C
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
