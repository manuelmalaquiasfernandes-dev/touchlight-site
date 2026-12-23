import { TOUCHLIGHT_CONFIG } from '../config';

export interface PlatformAsset {
  name: string;
  size: number;
  sha256: string;
  browser_download_url: string;
}

export interface ReleaseManifest {
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  notes: string;
  platforms: {
    windows: PlatformAsset | null;
    android: PlatformAsset | null;
    macos: PlatformAsset | null;
  };
}

export type ManifestLoadState =
  | { status: 'loading' }
  | { status: 'ready'; manifest: ReleaseManifest }
  | { status: 'error' };

const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/i;
const TAG_REGEX = /^v?[0-9A-Za-z._-]{1,32}$/;
const TRUSTED_RELEASE_PREFIX =
  'https://github.com/manuelmalaquiasfernandes-dev/touchlight-releases/releases/';

function getManifestUrl(): string {
  const base = import.meta.env.BASE_URL || './';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${TOUCHLIGHT_CONFIG.latestManifestPath}`;
}

function parseValidatedAsset(
  raw: unknown,
  expectedTag: string,
  expectedFileName: string
): PlatformAsset | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;

  const name = typeof record.name === 'string' ? record.name : '';
  const size = typeof record.size === 'number' && Number.isFinite(record.size) ? record.size : 0;
  const sha256 = typeof record.sha256 === 'string' ? record.sha256.trim().toLowerCase() : '';
  const browserDownloadUrl =
    typeof record.browser_download_url === 'string' ? record.browser_download_url.trim() : '';

  const expectedDownloadUrl = `${TRUSTED_RELEASE_PREFIX}download/${encodeURIComponent(
    expectedTag
  )}/${expectedFileName}`;

  if (
    name !== expectedFileName ||
    size <= 0 ||
    !SHA256_HEX_REGEX.test(sha256) ||
    browserDownloadUrl !== expectedDownloadUrl
  ) {
    return null;
  }

  return {
    name,
    size,
    sha256,
    browser_download_url: browserDownloadUrl,
  };
}

export async function fetchLatestManifest(signal?: AbortSignal): Promise<ReleaseManifest> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 8000);

  const onExternalAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  try {
    const response = await fetch(getManifestUrl(), {
      method: 'GET',
      cache: 'no-cache',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      throw new Error('Manifesto inválido (HTML recebido)');
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== 'object') {
      throw new Error('JSON de manifesto inválido');
    }

    const record = data as Record<string, unknown>;
    const tag = typeof record.tag === 'string' ? record.tag.trim() : '';
    if (!TAG_REGEX.test(tag)) {
      throw new Error('Tag ausente ou inválida no manifesto');
    }

    const version =
      typeof record.version === 'string' && record.version.trim()
        ? record.version.trim()
        : tag.replace(/^v/i, '');

    const publishedAt = typeof record.publishedAt === 'string' ? record.publishedAt : '';
    const releaseUrl =
      typeof record.releaseUrl === 'string' &&
      record.releaseUrl.startsWith(TRUSTED_RELEASE_PREFIX)
        ? record.releaseUrl
        : TOUCHLIGHT_CONFIG.releasesPageUrl;

    const notes = typeof record.notes === 'string' ? record.notes : '';
    const rawPlatforms =
      record.platforms && typeof record.platforms === 'object'
        ? (record.platforms as Record<string, unknown>)
        : {};

    return {
      version,
      tag,
      publishedAt,
      releaseUrl,
      notes,
      platforms: {
        windows: parseValidatedAsset(rawPlatforms.windows, tag, 'TouchLight.exe'),
        android: parseValidatedAsset(rawPlatforms.android, tag, 'TouchLight.apk'),
        macos: parseValidatedAsset(rawPlatforms.macos, tag, 'TouchLight.dmg'),
      },
    };
  } catch (error) {
    if (timedOut && !signal?.aborted) {
      throw new Error('Tempo limite ao carregar o manifesto de versões.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

/** Formatação rigorosa em mebibytes (1 MiB = 1024² bytes) */
export function formatFileSizeMiB(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mib = bytes / (1024 * 1024);
  return `${mib.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MiB`;
}

export function formatReleaseDatePt(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return '';
  return new Date(parsed).toLocaleDateString('pt-PT', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export async function copyTextToClipboard(value: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Continua para o fallback
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
