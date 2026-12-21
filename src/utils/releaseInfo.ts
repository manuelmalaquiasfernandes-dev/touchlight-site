import { TOUCHLIGHT_CONFIG } from '../config';

export interface ReleaseAssetInfo {
  name: string;
  sizeBytes: number;
  sha256: string;
}

export interface ReleaseMetadata {
  tagName: string;
  publishedAt: string;
  releaseUrl: string;
  hasDmgAsset: boolean;
  assets: {
    exe?: ReleaseAssetInfo;
    apk?: ReleaseAssetInfo;
    dmg?: ReleaseAssetInfo;
  };
}

/**
 * Metadados e checksums SHA-256 verificados da última Release pública conhecida.
 * Atualizados automaticamente no cliente a partir da API oficial de GitHub Releases.
 */
export const FALLBACK_RELEASE_METADATA: ReleaseMetadata = {
  tagName: 'v3.3.2',
  publishedAt: '2026-12-21T16:08:47Z',
  releaseUrl:
    'https://github.com/manuelmalaquiasfernandes-dev/touchlight-releases/releases/tag/v3.3.2',
  hasDmgAsset: false,
  assets: {
    exe: {
      name: 'TouchLight.exe',
      sizeBytes: 386375765,
      sha256: '352adb685cdba85107eeef536f0ae2b3ee2122111100ae7411b6d6f3d4ec872b',
    },
    apk: {
      name: 'TouchLight.apk',
      sizeBytes: 4821174,
      sha256: '7fe15235c596de6cf96d6b181e0a06578898aed2ea34ed216ac554641c32aed9',
    },
  },
};

const SHA256_HEX_REGEX = /^[0-9a-f]{64}$/i;
const TAG_REGEX = /^v?[0-9A-Za-z._-]{1,32}$/;
const TRUSTED_RELEASE_PREFIX =
  'https://github.com/manuelmalaquiasfernandes-dev/touchlight-releases/releases/';

function parseSha256Digest(digest: unknown): string | null {
  if (typeof digest !== 'string') return null;
  const cleaned = digest.startsWith('sha256:') ? digest.slice(7).trim() : digest.trim();
  return SHA256_HEX_REGEX.test(cleaned) ? cleaned.toLowerCase() : null;
}

function isTrustedReleaseUrl(url: unknown): url is string {
  return typeof url === 'string' && url.startsWith(TRUSTED_RELEASE_PREFIX);
}

export async function fetchLatestReleaseMetadata(): Promise<ReleaseMetadata> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const response = await fetch(TOUCHLIGHT_CONFIG.latestReleaseApiUrl, {
      method: 'GET',
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      return FALLBACK_RELEASE_METADATA;
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== 'object') {
      return FALLBACK_RELEASE_METADATA;
    }

    const record = data as Record<string, unknown>;
    const tagName =
      typeof record.tag_name === 'string' && TAG_REGEX.test(record.tag_name)
        ? record.tag_name
        : FALLBACK_RELEASE_METADATA.tagName;

    const publishedAt =
      typeof record.published_at === 'string'
        ? record.published_at
        : FALLBACK_RELEASE_METADATA.publishedAt;

    const releaseUrl = isTrustedReleaseUrl(record.html_url)
      ? record.html_url
      : TOUCHLIGHT_CONFIG.releasesPageUrl;

    const assets: ReleaseMetadata['assets'] = {};
    let hasDmgAsset = false;

    if (Array.isArray(record.assets)) {
      for (const rawAsset of record.assets) {
        if (!rawAsset || typeof rawAsset !== 'object') continue;
        const asset = rawAsset as Record<string, unknown>;
        const name = typeof asset.name === 'string' ? asset.name : '';
        const sizeBytes =
          typeof asset.size === 'number' && Number.isFinite(asset.size) && asset.size > 0
            ? asset.size
            : 0;

        if (name === 'TouchLight.dmg') {
          hasDmgAsset = true;
        }

        const sha256 = parseSha256Digest(asset.digest);
        if (!sha256) continue;

        if (name === 'TouchLight.exe') {
          assets.exe = { name, sizeBytes, sha256 };
        } else if (name === 'TouchLight.apk') {
          assets.apk = { name, sizeBytes, sha256 };
        } else if (name === 'TouchLight.dmg') {
          assets.dmg = { name, sizeBytes, sha256 };
        }
      }
    }

    return {
      tagName,
      publishedAt,
      releaseUrl,
      hasDmgAsset,
      assets: {
        exe: assets.exe ?? FALLBACK_RELEASE_METADATA.assets.exe,
        apk: assets.apk ?? FALLBACK_RELEASE_METADATA.assets.apk,
        dmg: assets.dmg,
      },
    };
  } catch {
    return FALLBACK_RELEASE_METADATA;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function formatFileSizePt(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} MB`;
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
