import { useState } from 'react';
import {
  Download,
  Monitor,
  TabletSmartphone,
  QrCode,
  Usb,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';
import touchlightSetupImg from '../assets/images/touchlight_setup_clean_1797781471521.jpg';

interface DownloadSectionProps {
  onRequestAccess: (prefillMessage: string) => void;
}

export function DownloadSection({ onRequestAccess }: DownloadSectionProps) {
  const [imgError, setImgError] = useState(false);

  const hasWindowsRelease = TOUCHLIGHT_CONFIG.windowsDownloadUrl.trim().length > 0;
  const hasAndroidRelease = TOUCHLIGHT_CONFIG.androidDownloadUrl.trim().length > 0;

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
            Gratuito em Modo 3D para preparar espetáculos
          </h2>
          <p className="mt-3.5 sm:mt-4 text-[15px] sm:text-base text-neutral-300 leading-relaxed">
            Instale no computador, crie o mapa de projetores e programe cenas no visualizador 3D
            sem custos. Para enviar sinal DMX512 real ao palco, basta ligar a interface USB-C.
          </p>
        </div>

        {/* Dois Cartões Principais: Windows e Tablet/Telemóvel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {/* Cartão 1: Windows 10 / 11 */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Monitor className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400 tabular-nums">
                  Windows 10 / 11 · 64-bit · TouchLight.exe
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Windows 10 / 11
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Executável direto <span className="text-white font-medium">TouchLight.exe</span>{' '}
                com consola de 2 universos DMX512, visualizador 3D integrado e ligação imediata
                a tablets e telemóveis na mesma rede ou por cabo USB-C.
              </p>
            </div>

            <div className="mt-7 sm:mt-8 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-4">
                {hasWindowsRelease ? (
                  <a
                    href={TOUCHLIGHT_CONFIG.windowsDownloadUrl}
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Descarregar TouchLight.exe
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestAccess(
                        'Olá, gostaria de receber o link de descarga do TouchLight.exe para Windows 10/11.'
                      )
                    }
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Descarregar / Pedir Acesso
                  </button>
                )}

                <span className="text-xs text-neutral-400 text-center sm:text-left">
                  Modo 3D gratuito · Sem subscrição
                </span>
              </div>

              {/* Nota curta sobre Windows SmartScreen junto ao botão de descarga */}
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

          {/* Cartão 2: Tablet & Telemóvel */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 lg:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <TabletSmartphone className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400">
                  Wi-Fi · Hotspot · USB-C · Android
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Tablet &amp; Telemóvel
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Duas formas de controlar o espetáculo por toque, consoante o seu equipamento em palco:
              </p>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-3.5 pb-4 border-b border-white/[0.07]">
                  <QrCode className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Ligação por QR Code ao PC (Wi-Fi, Hotspot ou USB-C)
                    </h4>
                    <p className="mt-1 text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                      Aponte a câmara ao QR Code mostrado no TouchLight para Windows e abra a
                      consola multi-toque instantaneamente em qualquer tablet ou telemóvel.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Usb className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      App Android Autónoma por Cabo USB-C
                    </h4>
                    <p className="mt-1 text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                      Ligue a interface DMX512 USB-C diretamente a um tablet ou telemóvel Android
                      e opere o espetáculo completo sem precisar de portátil.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-7 sm:mt-8 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3 sm:gap-4">
              {hasAndroidRelease ? (
                <a
                  href={TOUCHLIGHT_CONFIG.androidDownloadUrl}
                  download
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  <Download className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                  Descarregar App Android
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onRequestAccess(
                      'Olá, gostaria de saber mais sobre o controlo em Tablet e pedir acesso à app Android autónoma por cabo USB-C.'
                    )
                  }
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  Pedir Acesso à App Android
                  <ArrowRight className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                </button>
              )}

              <span className="text-xs text-neutral-400 text-center sm:text-left">
                QR Code incluído na versão PC
              </span>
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
              A interface USB-C TouchLight ativa a saída física dos 2 universos DMX512
              (1024 canais) no Windows, tablet ou telemóvel Android, sem licenças anuais nem
              mensalidades.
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
