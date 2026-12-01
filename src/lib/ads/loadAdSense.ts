// ============================================================================
// loadAdSense.ts
// Google AdSenseのスクリプトを一度だけ読み込むヘルパー。
// VITE_ADSENSE_CLIENT_ID が未設定の場合は何もしない。
// ============================================================================

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

let loaded = false;

export function loadAdSenseScript(): boolean {
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;
  if (!clientId || !import.meta.env.PROD) return false;
  if (loaded) return true;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
  loaded = true;
  return true;
}
