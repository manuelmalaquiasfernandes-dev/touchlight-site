const CACHE_PREFIX = 'touchlight-cache-';
const LEGACY_CACHE_PREFIX = 'touchlight-shell-';
const CACHE_NAME = 'touchlight-cache-v4';

const KNOWN_NAVIGATION_PATHS = new Set(['/', '/index.html']);

const EXCLUDED_BINARY_EXT_RE = /\.(exe|apk|dmg|msi|zip|tar|gz|7z)$/i;

function isExcludedPath(pathname) {
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/ws/') ||
    pathname.startsWith('/auth/')
  ) {
    return true;
  }
  return EXCLUDED_BINARY_EXT_RE.test(pathname);
}

function isExpectedMimeForPath(pathname, response) {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (!contentType) return false;

  const isHtml = contentType.includes('text/html') || contentType.includes('application/xhtml');

  if (/\.(js|mjs|cjs)$/i.test(pathname)) {
    return !isHtml && (contentType.includes('javascript') || contentType.includes('ecmascript'));
  }
  if (/\.css$/i.test(pathname)) {
    return !isHtml && contentType.includes('text/css');
  }
  if (/\.json$/i.test(pathname)) {
    return !isHtml && (contentType.includes('application/json') || contentType.includes('+json'));
  }
  if (/\.(glb|gltf|wasm)$/i.test(pathname)) {
    return !isHtml;
  }
  if (/\.svg$/i.test(pathname)) {
    return !isHtml && contentType.includes('image/svg+xml');
  }
  if (/\.(png|jpe?g|webp|gif|ico)$/i.test(pathname)) {
    return !isHtml && contentType.startsWith('image/');
  }
  if (/\.(woff2?|ttf|otf|eot)$/i.test(pathname)) {
    return !isHtml && (contentType.startsWith('font/') || contentType.includes('application/font') || contentType.includes('application/octet-stream'));
  }
  if (KNOWN_NAVIGATION_PATHS.has(pathname)) {
    return isHtml;
  }
  return !isHtml;
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(['/manifest.json', '/touchlight-icon.svg']).catch(() => undefined),
    ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (k) =>
                (k.startsWith(CACHE_PREFIX) || k.startsWith(LEGACY_CACHE_PREFIX)) &&
                k !== CACHE_NAME,
            )
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache live DMX API, WebSocket, auth endpoints, or installer binaries
  if (isExcludedPath(url.pathname)) {
    return;
  }

  // Always fetch fresh HTML on navigation; only fall back to cached shell for known SPA routes
  if (request.mode === 'navigate') {
    if (!KNOWN_NAVIGATION_PATHS.has(url.pathname)) {
      return;
    }
    event.respondWith(
      fetch(new Request(request, { cache: 'no-store' }))
        .then((response) => {
          if (
            response &&
            response.ok &&
            response.type === 'basic' &&
            isExpectedMimeForPath(url.pathname, response)
          ) {
            const clone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put('/', clone))
              .catch(() => undefined);
          }
          return response;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  // Cache-first for Vite hashed static assets under /assets/* (strict MIME check, never HTML fallback)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (
            response &&
            response.ok &&
            response.type === 'basic' &&
            isExpectedMimeForPath(url.pathname, response)
          ) {
            const clone = response.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, clone))
              .catch(() => undefined);
          }
          return response;
        });
      }),
    );
    return;
  }

  // Network-first for static same-origin assets (icons, manifest, models) with strict MIME validation
  // and NO HTML fallback (missing .json/.glb/.js/.css must fail honestly rather than return index.html)
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (
          response &&
          response.ok &&
          response.type === 'basic' &&
          isExpectedMimeForPath(url.pathname, response)
        ) {
          const clone = response.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(request, clone))
            .catch(() => undefined);
        }
        return response;
      })
      .catch(() =>
        caches.match(request).then(
          (cached) => cached || new Response('Offline resource unavailable', { status: 503 }),
        ),
      ),
  );
});
