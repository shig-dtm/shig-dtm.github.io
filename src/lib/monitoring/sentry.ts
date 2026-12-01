// ============================================================================
// sentry.ts
// 本番環境でのエラートラッキング（Sentry）。
// VITE_SENTRY_DSN が設定されていない場合は何もしない（未設定でもアプリは正常動作する）。
// ============================================================================

export function initErrorTracking(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || !import.meta.env.PROD) return;

  import('@sentry/browser')
    .then(({ init, browserTracingIntegration }) => {
      init({
        dsn,
        integrations: [browserTracingIntegration()],
        // 個人開発の小規模アプリのため、サンプリング率は低めに抑えてイベント消費を節約する。
        tracesSampleRate: 0.1,
      });
    })
    .catch(() => {
      // 監視ツールの読み込み失敗はアプリ本体に影響させない。
    });
}
