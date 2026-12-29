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
  ManifestLoadState,
  fetchLatestManifest,
  formatFileSizeMiB,
  formatReleaseDatePt,
} from '../utils/releaseInfo';

function publicReleaseNotes(notes: string | undefined, tag: string | undefined): string {
  if (tag === 'v3.3.55') {
    return 'Rotação do microfone em 360°, miniaturas 3D mais rápidas e legíveis, modelos de palco revistos e correção da seleção de cores DMX.';
  }
  if (tag === 'v3.3.54') {
    return 'Janela adicional abre a consola do show ativo; Flash e sincronização entre janelas mais estáveis.';
  }
  if (tag === 'v3.3.53') {
    return 'Biblioteca de palco, persistência de cenários e sincronização entre janelas reforçadas, com melhorias de desempenho e estabilidade.';
  }
  if (tag === 'v3.3.52') {
    return 'Visualizador 3D e biblioteca de palco reforçados, com melhorias de seleção, modelos e estabilidade. Programador mais bem adaptado às capacidades dos equipamentos e proteções de segurança revistas.';
  }
  if (tag === 'v3.3.51') {
    return 'Janelas independentes para trabalhar em diferentes menus, com show e seleção partilhados. Seleção múltipla para copiar, mover e eliminar objetos. Ajustes 3D mais precisos, melhorias no coro e na iluminação.';
  }
  if (tag === 'v3.3.50') {
    return 'Janelas TouchLight reabrem o show ativo e sincronizam seleção e menu. Palcos guardam fixtures, ambiente, master e vistas; palco e show podem ser combinados na biblioteca. Altura mínima 0, movimentos múltiplos, eliminação de projetos protegida e maior cobertura de luz no 3D.';
  }
  if (tag === 'v3.3.49') {
    return 'Corrigida a atualização integrada em instalações antigas do Windows sem configuração do atualizador; o fallback fica nos dados do utilizador.';
  }
  if (tag === 'v3.3.48') {
    return 'Palcos com formato versionado e migração de dados; proteção contra auto-save vazio; seleção 3D mantida ao abrir a configuração; base completa para a torre de iluminação.';
  }
  if (tag === 'v3.3.47') {
    return 'Visualizador 3D: handles do suporte de microfone só aparecem quando selecionado; altura ajustável na vertical; movimento por setas com passo configurável; seleção e câmara mais estáveis. Melhorias no tambor, flauta transversal, acordeão e coro.';
  }
  if (tag === 'v3.3.46') {
    return 'Ícone TouchLight corrigido no atalho e no executável Windows. Biblioteca offline ampliada para 227 modos de 110 modelos de iluminação.';
  }
  if (tag === 'v3.3.45') {
    return 'Biblioteca de palco mais estável, suporte de microfone ajustável por dois pontos e novos modos de fixtures disponíveis offline.';
  }
  if (tag === 'v3.3.44') {
    return 'Estabilidade do visualizador 3D reforçada durante o arrasto, com recuperação automática e publicação protegida sem expor credenciais.';
  }
  if (tag === 'v3.3.42') {
    return 'Visualizador 3D: recuperação de arrasto reforçada para evitar o aviso temporário de indisponibilidade causado por atualizações cénicas transitórias.';
  }
  if (tag === 'v3.3.41') {
    return 'Visualizador 3D mais resiliente ao iniciar e ao mover objetos. Biblioteca com flautista, xilofonista e palco médio coberto; controlos de posição com incrementos rápidos e rótulos simplificados.';
  }
  if (tag === 'v3.3.40') {
    return 'Biblioteca 3D: corrigida a abertura em ecrã completo, com rolagem acessível e último objeto sempre alcançável. Visualizador 3D: modal isolado dos contentores internos para evitar o painel cortado depois de adicionar ao palco.';
  }
  const clean = (notes ?? '').split(/\r?\n/).filter((line) => {
    const value = line.trim();
    return value && !/sha-?256|\.blockmap|latest\.yml|TouchLight\.exe|TouchLight\.apk|WebDemo\.zip/i.test(value) && !/^[0-9a-f]{64}\b/i.test(value);
  }).join('\n').trim();
  return clean || 'Melhorias de estabilidade, compatibilidade e experiência de utilização.';
}

export function DownloadSection() {
  const [manifestState, setManifestState] = useState<ManifestLoadState>({ status: 'loading' });
  const [demoVersion, setDemoVersion] = useState<string | null>(null);
  const [showAndroidGuide, setShowAndroidGuide] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    void fetchLatestManifest(controller.signal)
      .then((manifest) => {
        if (active) {
          setManifestState({ status: 'ready', manifest });
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (active) {
          setManifestState({ status: 'error' });
        }
      });

    void fetch(`/demo-version.json?ts=${Date.now()}`, { signal: controller.signal, cache: 'no-store' })
      .then((response) => (response.ok ? response.json() as Promise<{ version?: string }> : Promise.reject(new Error('demo version unavailable'))))
      .then((payload) => {
        if (active && typeof payload.version === 'string') setDemoVersion(payload.version);
      })
      .catch((err) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) setDemoVersion(null);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const manifest = manifestState.status === 'ready' ? manifestState.manifest : null;
  const manifestFailed = manifestState.status === 'error';
  const manifestLoading = manifestState.status === 'loading';

  const winAsset = manifest?.platforms.windows ?? null;
  const apkAsset = manifest?.platforms.android ?? null;
  const dmgAsset = manifest?.platforms.macos ?? null;
  const releaseDate = manifest ? formatReleaseDatePt(manifest.publishedAt) : '';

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
            Descarrega grátis e começa a programar os teus espetáculos em minutos — sem registo nem
            mensalidades.
          </p>
          {manifest && (
            <p className="mt-2.5 text-xs text-neutral-400 tabular-nums">
              Release pública ativa:{' '}
              <a
                href={manifest.releaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neutral-200 hover:text-[#f59e0b] underline underline-offset-4 transition-colors"
              >
                {manifest.tag}
              </a>
              {releaseDate ? ` · ${releaseDate}` : ''}
            </p>
          )}
          {demoVersion && (
            <p className="mt-2 text-xs text-neutral-400 tabular-nums">
              Versão atual do site/demonstração: <span className="text-neutral-200">v{demoVersion}</span>
            </p>
          )}
          {manifest && (
            <div className="mt-4 rounded-lg border border-white/10 bg-[#0f131b] p-4 text-sm text-neutral-300">
              <p className="font-semibold text-white">Estado da versão {manifest.tag}</p>
              <p className="mt-1 text-xs">
                Disponível para download · {[winAsset && 'Windows', apkAsset && 'Android', dmgAsset && 'macOS'].filter(Boolean).join(' · ') || 'Sem instaladores disponíveis'}
              </p>
              {manifest && <details className="mt-3">
                <summary className="cursor-pointer text-[#f59e0b]">Notas de atualização</summary>
                <p className="mt-2 whitespace-pre-wrap break-words text-xs">{publicReleaseNotes(manifest.notes, manifest.tag)}</p>
              </details>}
            </div>
          )}
        </div>

        {/* Aviso quando o manifesto /latest.json não pode ser lido */}
        {manifestFailed && (
          <div
            role="alert"
            className="mb-6 rounded-xl bg-[#0f131b] border border-[#f59e0b]/30 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-white">
                  Disponibilidade por confirmar
                </p>
                <p className="mt-1 text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                  Não foi possível ler o manifesto oficial de versões neste momento. Consulta a
                  página de versões para descarregar e confirmar os ficheiros publicados.
                </p>
              </div>
            </div>
            <a
              href={TOUCHLIGHT_CONFIG.releasesPageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 min-h-[42px] text-xs font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
            >
              Abrir página de versões
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}

        {/* Grelha 2×2 de Plataformas: Windows, Android/Tablet, macOS e iPhone/iPad */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 items-stretch">
          {/* Cartão 1: Instalador Windows (.exe) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Monitor className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400 tabular-nums">
                  Windows 10 / 11 · 64-bit · .exe
                  {winAsset ? ` · ${formatFileSizeMiB(winAsset.size)}` : ''}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Instalador Windows
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Executável oficial <span className="text-white font-medium">TouchLight.exe</span>{' '}
                com interface de 2 universos DMX512, visualizador 3D integrado e ligação imediata a
                tablets e telemóveis por QR Code (Wi-Fi, Hotspot ou USB-C).
              </p>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                {winAsset ? (
                  <a
                    href={winAsset.browser_download_url}
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Descarregar Instalador Windows
                  </a>
                ) : manifestFailed ? (
                  <a
                    href={TOUCHLIGHT_CONFIG.releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Ver versões disponíveis
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-neutral-400 bg-white/[0.04] border border-white/[0.08] rounded-lg cursor-not-allowed whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {manifestLoading ? 'A verificar versão…' : 'Indisponível nesta release'}
                  </button>
                )}

                <span className="text-xs text-neutral-400 text-center sm:text-left tabular-nums">
                  {winAsset && manifest
                    ? `Versão ${manifest.tag}`
                    : manifestFailed
                      ? 'Disponibilidade por confirmar'
                      : 'Versões disponíveis'}
                </span>
              </div>

              {/* Nota transparente sobre Windows SmartScreen sem sugerir desativar proteções */}
              <div className="rounded-lg bg-white/[0.025] border border-white/[0.07] p-3.5 flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs text-neutral-400 leading-relaxed">
                  <span className="text-neutral-200 font-medium">Nota (Windows SmartScreen):</span>{' '}
                  por ser software independente, o Windows SmartScreen pode pedir confirmação antes
                  de abrir o instalador. Em computadores geridos (ex.: escolas ou Smart App Control
                  ativo), confirma a política do sistema.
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
                  {apkAsset ? ` · ${formatFileSizeMiB(apkAsset.size)}` : ''}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                Android / Tablet
              </h3>
              <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                Aplicação autónoma <span className="text-white font-medium">TouchLight.apk</span>{' '}
                otimizada para ecrãs tácteis. Opera o espetáculo diretamente ou liga ao computador
                em segundos:
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3">
                  <Usb className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Modo autónomo por USB-C:</span>{' '}
                    liga a interface DMX512 diretamente ao tablet ou telemóvel Android sem portátil.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <QrCode className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Controlo remoto por QR Code:</span>{' '}
                    sincroniza com o computador via Wi-Fi, Hotspot ou cabo USB-C.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                {apkAsset ? (
                  <a
                    href={apkAsset.browser_download_url}
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Descarregar TouchLight.apk
                  </a>
                ) : manifestFailed ? (
                  <a
                    href={TOUCHLIGHT_CONFIG.releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Ver versões disponíveis
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-neutral-400 bg-white/[0.04] border border-white/[0.08] rounded-lg cursor-not-allowed whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    {manifestLoading ? 'A verificar versão…' : 'Indisponível nesta release'}
                  </button>
                )}

                <span className="text-xs text-neutral-400 text-center sm:text-left tabular-nums">
                  {apkAsset && manifest
                    ? `Versão ${manifest.tag}`
                    : manifestFailed
                      ? 'Disponibilidade por confirmar'
                      : 'Versões disponíveis'}
                </span>
              </div>

              {/* Nota discreta + instruções expansíveis de instalação direta do APK */}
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
                      • Abre o ficheiro <span className="text-neutral-200">TouchLight.apk</span> a
                      partir das transferências do teu dispositivo Android.
                    </p>
                    <p>
                      • Por ser uma instalação direta fora da Play Store, o Android pode pedir
                      confirmação de origem do navegador e verificação do Google Play Protect antes
                      de instalar.
                    </p>
                    <p>
                      • Confirma sempre que o ficheiro provém do endereço oficial antes de avançar.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </article>

          {/* Cartão 3: macOS (.dmg — desativado se não existir asset com SHA-256) */}
          <article className="bg-[#0f131b] border border-white/[0.08] rounded-xl p-5 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <Laptop className="w-6 h-6 text-[#f59e0b] shrink-0" aria-hidden="true" />
                <span className="text-xs text-neutral-400 tabular-nums">
                  macOS · .dmg
                  {dmgAsset ? (
                    ` · ${formatFileSizeMiB(dmgAsset.size)}`
                  ) : manifestFailed ? (
                    <>
                      <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>
                      <span className="text-neutral-300">Disponibilidade por confirmar</span>
                    </>
                  ) : (
                    <>
                      <span className="text-neutral-600 mx-1" aria-hidden="true">·</span>
                      <span className="text-[#f59e0b] font-medium">Em preparação</span>
                    </>
                  )}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                macOS
              </h3>

              {dmgAsset ? (
                <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                  Instalador <span className="text-white font-medium">TouchLight.dmg</span> para Mac
                  com interface DMX512 de 2 universos, visualizador 3D integrado e ligação
                  multi-toque por QR Code a iPad, iPhone ou Android.
                </p>
              ) : manifestFailed ? (
                <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                  Disponibilidade por confirmar. Consulta diretamente a página de versões
                  ou abre a versão web no navegador.
                </p>
              ) : (
                <p className="mt-3 text-sm sm:text-[15px] text-neutral-300 leading-relaxed">
                  Ainda não há instalador para macOS. Podes experimentar a versão web. O palco 3D
                  requer WebGL 2. Para controlar um espetáculo por QR, abre a ligação gerada pelo
                  computador na mesma rede.
                </p>
              )}
            </div>

            <div className="mt-7 pt-6 border-t border-white/[0.07] space-y-4">
              {dmgAsset ? (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                  <a
                    href={dmgAsset.browser_download_url}
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-semibold text-[#080a0f] bg-[#f59e0b] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Descarregar TouchLight.dmg
                  </a>

                  <span className="text-xs text-neutral-400 text-center sm:text-left tabular-nums">
                    Versão {manifest?.tag}
                  </span>
                </div>
              ) : manifestFailed ? (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <a
                    href={TOUCHLIGHT_CONFIG.releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Ver versões disponíveis
                  </a>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-neutral-500 bg-white/[0.03] border border-white/[0.08] rounded-lg cursor-not-allowed whitespace-nowrap"
                  >
                    <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                    Em preparação
                  </button>

                  <a
                    href={TOUCHLIGHT_CONFIG.webAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 min-h-[46px] text-sm font-medium text-white bg-white/[0.06] hover:bg-white/[0.11] border border-white/[0.12] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f59e0b]"
                  >
                    <ExternalLink className="w-4 h-4 text-[#f59e0b] shrink-0" aria-hidden="true" />
                    Abrir versão web
                  </a>
                </div>
              )}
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
                <span className="text-white font-medium">Web App</span> no Safari, sem precisar de
                ficheiros <span className="font-mono text-xs text-neutral-200">.apk</span> nem App
                Store.
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-start gap-3">
                  <QrCode className="w-4 h-4 text-[#f59e0b] shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="text-xs sm:text-[13px] text-neutral-400 leading-relaxed">
                    <span className="text-neutral-200 font-medium">Sem DMX por USB no iOS/iPadOS:</span>{' '}
                    para controlar o espetáculo remotamente, lê o QR Code gerado pelo computador na
                    mesma rede.
                  </p>
                </div>
              </div>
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
                  Abrir versão web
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
