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
  ShieldCheck,
  Copy,
  Check,
  Terminal,
} from 'lucide-react';
import { TOUCHLIGHT_CONFIG } from '../config';
import {
  FALLBACK_RELEASE_METADATA,
  ReleaseMetadata,
  copyTextToClipboard,
  fetchLatestReleaseMetadata,
  formatFileSizePt,
  formatReleaseDatePt,
} from '../utils/releaseInfo';

const POWERSHELL_CMD = 'Get-FileHash .\\TouchLight.exe -Algorithm SHA256';
const UNIX_CMD = 'sha256sum TouchLight.apk';

export function DownloadSection() {
  const [release, setRelease] = useState<ReleaseMetadata>(FALLBACK_RELEASE_METADATA);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 2200);
    }
  };

  const exeAsset = release.assets.exe;
  const apkAsset = release.assets.apk;
  const publishedDate = formatReleaseDatePt(release.publishedAt);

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
            Transferência direta por HTTPS a partir das Releases públicas oficiais no GitHub, sem
            registo nem subscrições — pronto para utilizar com a{' '}
            <span className="text-white font-medium">Interface DMX e Visualizador 3D</span>.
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

                <span className="text-xs text-neutral-400 text-center sm:text-left tabular-nums">
                  GitHub Releases · {release.tagName}
                </span>
              </div>

              {/* Nota honesta sobre Windows SmartScreen junto ao botão */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-neutral-400 leading-relaxed">
                  <span className="text-neutral-200 font-medium">Nota de segurança (SmartScreen):</span>{' '}
                  por ser software independente ainda sem certificado comercial EV, o Windows ou o
                  navegador podem mostrar um aviso de ficheiro pouco comum. Confirme sempre o
                  SHA-256 abaixo antes de executar.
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

            <div className="mt-7 pt-6 border-t border-white/[0.07] flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
              <a
                href={TOUCHLIGHT_CONFIG.androidDownloadUrl}
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                Descarregar TouchLight.apk
              </a>

              <span className="text-xs text-neutral-400 text-center sm:text-left tabular-nums">
                GitHub Releases · {release.tagName}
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

        {/* Painel de Transparência, Editor, Versão Atual e Verificação SHA-256 */}
        <div className="mt-5 sm:mt-6 bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 lg:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-white/[0.07]">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white">
                  Transparência e Verificação de Integridade (SHA-256)
                </h3>
                <p className="mt-1 text-xs sm:text-[13px] text-neutral-400 leading-relaxed tabular-nums">
                  Editor:{' '}
                  <span className="text-neutral-200 font-medium">
                    {TOUCHLIGHT_CONFIG.projectName} · {TOUCHLIGHT_CONFIG.publisherName}
                  </span>{' '}
                  <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>
                  Versão publicada:{' '}
                  <span className="text-white font-medium">{release.tagName}</span>
                  {publishedDate ? (
                    <>
                      <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>
                      <span>{publishedDate}</span>
                    </>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-[13px] shrink-0">
              <a
                href={release.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[#f59e0b] hover:text-[#fbbf24] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
              >
                Ver Release {release.tagName} no GitHub
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={TOUCHLIGHT_CONFIG.releasesPageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
              >
                Todas as Releases
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Checksums SHA-256 dos binários .exe e .apk */}
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {exeAsset && (
              <div className="rounded-lg bg-[#080a0f] border border-white/[0.08] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-neutral-200 tabular-nums">
                    TouchLight.exe{' '}
                    {exeAsset.sizeBytes ? (
                      <span className="text-neutral-500 font-normal">
                        ({formatFileSizePt(exeAsset.sizeBytes)})
                      </span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('sha-exe', exeAsset.sha256)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-neutral-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    {copiedId === 'sha-exe' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#f59e0b]" aria-hidden="true" />
                        Copiar SHA-256
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-[11px] sm:text-xs text-neutral-300 break-all select-all leading-relaxed">
                  {exeAsset.sha256}
                </p>
              </div>
            )}

            {apkAsset && (
              <div className="rounded-lg bg-[#080a0f] border border-white/[0.08] p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-neutral-200 tabular-nums">
                    TouchLight.apk{' '}
                    {apkAsset.sizeBytes ? (
                      <span className="text-neutral-500 font-normal">
                        ({formatFileSizePt(apkAsset.sizeBytes)})
                      </span>
                    ) : null}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('sha-apk', apkAsset.sha256)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-neutral-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    {copiedId === 'sha-apk' ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                        Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#f59e0b]" aria-hidden="true" />
                        Copiar SHA-256
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-[11px] sm:text-xs text-neutral-300 break-all select-all leading-relaxed">
                  {apkAsset.sha256}
                </p>
              </div>
            )}
          </div>

          {/* Instruções curtas de verificação e nota honesta */}
          <div className="mt-5 pt-5 border-t border-white/[0.07] grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-neutral-200">
                <Terminal className="w-3.5 h-3.5 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span>Como verificar a integridade antes de instalar:</span>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg bg-[#080a0f] border border-white/[0.07] px-3.5 py-2.5">
                <code className="font-mono text-[11px] sm:text-xs text-neutral-200 break-all">
                  {POWERSHELL_CMD}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopy('cmd-ps', POWERSHELL_CMD)}
                  className="self-start sm:self-auto inline-flex items-center gap-1 text-[11px] font-medium text-neutral-300 hover:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b] rounded"
                >
                  {copiedId === 'cmd-ps' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#f59e0b]" aria-hidden="true" />
                      PowerShell
                    </>
                  )}
                </button>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Em Linux ou macOS use{' '}
                <code className="font-mono text-neutral-300">{UNIX_CMD}</code> (ou{' '}
                <code className="font-mono text-neutral-300">shasum -a 256 TouchLight.apk</code>) e
                confirme que o resultado coincide integralmente com o SHA-256 acima e com a página
                oficial no GitHub.
              </p>
            </div>

            <div className="lg:col-span-5 text-xs text-neutral-400 leading-relaxed space-y-2">
              <p className="text-neutral-200 font-medium">
                Sobre avisos do Windows SmartScreen e navegadores
              </p>
              <p>
                Os ficheiros do TouchLight são publicados de forma independente sem certificado
                comercial pago (EV). Até ganharem reputação automática, o Microsoft SmartScreen ou o
                Google Safe Browsing podem apresentar um aviso preventivo — verifique sempre a
                origem oficial (<span className="text-neutral-300">github.com</span>) e o hash
                SHA-256 antes de prosseguir.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
