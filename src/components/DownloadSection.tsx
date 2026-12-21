import { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';
import {
  FALLBACK_RELEASE_METADATA,
  ReleaseMetadata,
  fetchLatestReleaseMetadata,
  formatFileSizePt,
} from '../utils/releaseInfo';

export function DownloadSection() {
  const [release, setRelease] = useState<ReleaseMetadata>(FALLBACK_RELEASE_METADATA);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  useEffect(() => {
    let active = true;
    void fetchLatestReleaseMetadata().then((data) => {
      if (active) {
        setRelease(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const exeAsset = release.assets.exe;
  const apkAsset = release.assets.apk;
  const dmgAsset = release.assets.dmg;
  const hasDmgRelease = release.hasDmgAsset;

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
            Descarregue grátis e comece a programar os seus espetáculos em minutos — sem registo nem
            mensalidades.
          </p>
        </div>

        {/* Grelha 2×2 de Plataformas: Windows, Android/Tablet, macOS e iPhone/iPad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {/* Cartão 1: Windows 10 / 11 (.exe) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Monitor className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400 tabular-nums">
                  Windows 10 / 11 · 64-bit · .exe
                  {exeAsset?.sizeBytes ? ` · ${formatFileSizePt(exeAsset.sizeBytes)}` : ''}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Windows
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Executável direto <span className="text-white font-medium">TouchLight.exe</span> com
                interface de 2 universos DMX512, visualizador 3D integrado e ligação imediata a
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
                  GitHub Releases · Última versão
                </span>
              </div>

              {/* Nota honesta sobre Windows SmartScreen junto ao botão */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-neutral-400 leading-relaxed">
                  <span className="text-neutral-200 font-medium">Nota (Windows SmartScreen):</span>{' '}
                  por ser software independente, o Windows pode mostrar um aviso na primeira
                  execução — clique em <span className="text-neutral-200">Mais informações</span> →{' '}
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
                <span className="text-xs text-neutral-400 tabular-nums">
                  Android · Tablet &amp; Telemóvel · .apk
                  {apkAsset?.sizeBytes ? ` · ${formatFileSizePt(apkAsset.sizeBytes)}` : ''}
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

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                <a
                  href={TOUCHLIGHT_CONFIG.androidDownloadUrl}
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                >
                  <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Descarregar TouchLight.apk
                </a>

                <span className="text-xs text-neutral-400 text-center sm:text-left">
                  GitHub Releases · Última versão
                </span>
              </div>

              {/* Nota discreta + instruções expansíveis de instalação do APK */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5">
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Aplicação oficial distribuída diretamente fora da Play Store para acesso USB DMX
                  completo.{' '}
                  <button
                    type="button"
                    onClick={() => setShowAndroidGuide((prev) => !prev)}
                    aria-expanded={showAndroidGuide}
                    aria-controls="android-install-guide"
                    className="inline font-medium text-[#f59e0b] hover:text-[#fbbf24] underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
                  >
                    Como instalar?
                  </button>
                </p>

                {showAndroidGuide && (
                  <div
                    id="android-install-guide"
                    className="mt-2.5 pt-2.5 border-t border-white/[0.07] space-y-1.5 text-xs text-neutral-400 leading-relaxed"
                  >
                    <p>
                      • Em equipamentos Samsung, pode ser necessário desativar temporariamente o
                      Bloqueador Automático (Definições → Segurança e Privacidade → Bloqueador
                      Automático) apenas durante a instalação.
                    </p>
                    <p>
                      • Se o Google Play Protect apresentar um aviso por ser uma instalação direta,
                      seleciona &apos;Mais detalhes&apos; → &apos;Transferir/Instalar mesmo
                      assim&apos;.
                    </p>
                    <p>
                      • Após instalar, podes voltar a ativar o Bloqueador Automático normalmente.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Cartão 3: macOS (.dmg — Em breve se ainda não existir release) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Laptop className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400 tabular-nums">
                  macOS · .dmg
                  {hasDmgRelease ? (
                    dmgAsset?.sizeBytes ? ` · ${formatFileSizePt(dmgAsset.sizeBytes)}` : ''
                  ) : (
                    <>
                      <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>
                      <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-medium text-[#f59e0b] bg-[#f59e0b]/10 border border-[#f59e0b]/25 rounded">
                        Em breve
                      </span>
                    </>
                  )}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                macOS
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Instalador <span className="text-white font-medium">TouchLight.dmg</span> para Mac
                com interface DMX512 de 2 universos, visualizador 3D integrado e ligação multi-toque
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
                {hasDmgRelease ? 'GitHub Releases · Última versão' : 'Em breve nas Releases'}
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
                  HTTPS direto · Sem instalação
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
      </div>
    </section>
  );
}
