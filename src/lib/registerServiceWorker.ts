/**
 * PWAのオフライン対応用Service Workerを登録する。
 * ページの初期描画をブロックしないよう、window の load イベント後に実行する。
 * サポートしていない環境（古いブラウザ等）では何もしない。
 */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    // GitHub Pagesのようなリポジトリ名サブパス配下でも正しいスコープで登録されるよう、
    // ルート絶対パス('/sw.js')ではなく現在のURLからの相対パスで登録する。
    const swUrl = new URL('sw.js', document.baseURI);
    navigator.serviceWorker.register(swUrl).catch(() => {
      // オフライン対応はあくまで付加機能のため、登録に失敗してもアプリ本体には影響させない。
    });
  });
}
