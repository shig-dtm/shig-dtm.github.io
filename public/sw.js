// ============================================================================
// Service Worker: PWAのオフライン対応。
// ビルド成果物（dist/assets/配下のJS/CSS）はVite側でファイル名にコンテンツハッシュが
// 付くため、install時に静的なファイル一覧を列挙することができない。そのため
// 「ネットワークから取得できたものを都度キャッシュに保存し、オフライン時は
// キャッシュから返す」runtime cachingの方式を採る。
//
// - ナビゲーション（HTML）リクエスト: ネットワーク優先、失敗時はキャッシュへフォールバック
//   （オンライン時は常に最新のindex.htmlを使い、オフライン時だけキャッシュを使う）。
// - 同一オリジンのその他GETリクエスト（JS/CSS/アイコン等）: キャッシュ優先、
//   無ければネットワークから取得してキャッシュに保存する。
// ============================================================================

const CACHE_VERSION = 'dtm-app-cache-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith('dtm-app-cache-') && name !== CACHE_VERSION)
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});

async function networkFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  try {
    const response = await fetch(request);
    cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    // オフライン時のナビゲーションで何もキャッシュが無い場合は、
    // キャッシュ済みのアプリ本体（index.html）へフォールバックする。
    // サブパス配下（例: GitHub Pages）にも対応するため、ルート絶対パスではなく
    // このSWの登録スコープ（self.registration.scope）を基準にする。
    const fallback = await cache.match(self.registration.scope);
    if (fallback) return fallback;
    throw new Error('offline and no cache available');
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      cache.put(request, response.clone());
    }
    return response;
  } catch (err) {
    if (cached) return cached;
    throw err;
  }
}
