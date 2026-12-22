#!/usr/bin/env node
/**
 * Pré-build: consulta a release pública mais recente de
 * `manuelmalaquiasfernandes-dev/touchlight-releases` e gera `public/latest.json`.
 *
 * Regras estritas:
 * - Suporta `GITHUB_TOKEN` em CI/Cloudflare Pages para evitar rate limit.
 * - Valida `size > 0`, `sha256` (64 hex) e `browser_download_url` da mesma tag.
 * - FALHA o build se qualquer asset publicado não tiver SHA-256 válido.
 * - Em ambiente local sem rede, só permite fallback seguro se
 *   `ALLOW_OFFLINE_MANIFEST_FALLBACK=1` for definido explicitamente fora de CI/produção.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT_DIR, 'public', 'latest.json');

const REPO_OWNER = 'manuelmalaquiasfernandes-dev';
const REPO_NAME = 'touchlight-releases';
const API_URL = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
const RELEASES_BASE_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}/releases`;

const SHA256_HEX_RE = /^[0-9a-f]{64}$/i;
const TAG_RE = /^v?[0-9A-Za-z._-]{1,32}$/;

const PLATFORM_ASSET_MAP = {
  'TouchLight.exe': 'windows',
  'TouchLight.apk': 'android',
  'TouchLight.dmg': 'macos',
};

function parseSha256FromDigest(digest) {
  if (typeof digest !== 'string') return null;
  const cleaned = digest.startsWith('sha256:') ? digest.slice(7).trim() : digest.trim();
  return SHA256_HEX_RE.test(cleaned) ? cleaned.toLowerCase() : null;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Fallback secundário: procura o SHA-256 nas notas da release apenas quando associado
 * ao nome exato do ficheiro (ex.: `<hash>  TouchLight.exe` ou `TouchLight.exe: <hash>`).
 */
function parseSha256FromReleaseBody(body, exactFileName) {
  if (typeof body !== 'string' || !body.trim()) return null;
  const escaped = escapeRegExp(exactFileName);

  const hashBeforeName = new RegExp(
    `(?:^|\\s)([0-9a-f]{64})\\s+\\*?${escaped}(?:\\s|$)`,
    'im'
  );
  const m1 = body.match(hashBeforeName);
  if (m1 && SHA256_HEX_RE.test(m1[1])) {
    return m1[1].toLowerCase();
  }

  const nameBeforeHash = new RegExp(
    `${escaped}[^\\r\\n]{0,60}?([0-9a-f]{64})(?:\\s|$)`,
    'im'
  );
  const m2 = body.match(nameBeforeHash);
  if (m2 && SHA256_HEX_RE.test(m2[1])) {
    return m2[1].toLowerCase();
  }

  return null;
}

function sanitizeReleaseNotes(body) {
  if (typeof body !== 'string') return '';
  return body.trim().slice(0, 2000);
}

async function fetchLatestRelease() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'touchlight-site-build/1.0',
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(API_URL, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`GitHub Releases API devolveu HTTP ${response.status} ${response.statusText}`);
    }

    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function buildValidatedManifest(release) {
  if (!release || typeof release !== 'object') {
    throw new Error('Resposta inválida da GitHub Releases API.');
  }

  const tag = typeof release.tag_name === 'string' ? release.tag_name.trim() : '';
  if (!TAG_RE.test(tag)) {
    throw new Error(`Tag de release inválida: "${tag}"`);
  }

  const version = tag.replace(/^v/i, '');
  const publishedAt =
    typeof release.published_at === 'string' && !Number.isNaN(Date.parse(release.published_at))
      ? release.published_at
      : '';

  const expectedTagUrlPrefix = `${RELEASES_BASE_URL}/download/${encodeURIComponent(tag)}/`;
  const releaseUrl =
    typeof release.html_url === 'string' && release.html_url.startsWith(`${RELEASES_BASE_URL}/`)
      ? release.html_url
      : `${RELEASES_BASE_URL}/tag/${encodeURIComponent(tag)}`;

  const notes = sanitizeReleaseNotes(release.body);
  const rawAssets = Array.isArray(release.assets) ? release.assets : [];

  const platforms = {
    windows: null,
    android: null,
    macos: null,
  };

  for (const rawAsset of rawAssets) {
    if (!rawAsset || typeof rawAsset !== 'object') continue;
    const name = typeof rawAsset.name === 'string' ? rawAsset.name : '';
    const platformKey = PLATFORM_ASSET_MAP[name];
    if (!platformKey) continue;

    const size =
      typeof rawAsset.size === 'number' && Number.isFinite(rawAsset.size) ? rawAsset.size : 0;
    if (size <= 0) {
      throw new Error(`Asset publicado "${name}" tem tamanho inválido (${size}).`);
    }

    const downloadUrl =
      typeof rawAsset.browser_download_url === 'string' ? rawAsset.browser_download_url : '';
    const expectedExactUrl = `${expectedTagUrlPrefix}${name}`;
    if (downloadUrl !== expectedExactUrl) {
      throw new Error(
        `URL do asset "${name}" não corresponde à tag ${tag}: esperado "${expectedExactUrl}", recebido "${downloadUrl}".`
      );
    }

    const sha256 =
      parseSha256FromDigest(rawAsset.digest) || parseSha256FromReleaseBody(release.body, name);

    if (!sha256) {
      throw new Error(
        `Asset publicado "${name}" na release ${tag} não possui um digest SHA-256 válido.`
      );
    }

    platforms[platformKey] = {
      name,
      size,
      sha256,
      browser_download_url: downloadUrl,
    };
  }

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    version,
    tag,
    publishedAt,
    releaseUrl,
    notes,
    platforms,
  };
}

function writeManifest(manifest) {
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

async function main() {
  const isProductionOrCi = Boolean(
    process.env.CI === 'true' ||
      process.env.CF_PAGES === '1' ||
      process.env.NODE_ENV === 'production'
  );
  const allowOfflineFallback =
    process.env.ALLOW_OFFLINE_MANIFEST_FALLBACK === '1' && !isProductionOrCi;

  try {
    const release = await fetchLatestRelease();
    const manifest = buildValidatedManifest(release);
    writeManifest(manifest);

    const activePlatforms = Object.entries(manifest.platforms)
      .filter(([, value]) => value !== null)
      .map(([key, value]) => `${key}=${value.name} (${(value.size / (1024 * 1024)).toFixed(2)} MiB)`)
      .join(', ');

    console.log(
      `[manifest] public/latest.json gerado com sucesso para ${manifest.tag} (${activePlatforms || 'sem assets'})`
    );
  } catch (error) {
    if (allowOfflineFallback && fs.existsSync(OUTPUT_PATH)) {
      console.warn(
        `[manifest] AVISO (modo local offline): a manter public/latest.json existente porque a consulta falhou: ${
          error instanceof Error ? error.message : String(error)
        }`
      );
      return;
    }

    console.error(
      `[manifest] ERRO ao gerar public/latest.json: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
    process.exit(1);
  }
}

void main();
