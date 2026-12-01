// ============================================================================
// ga.ts
// Google Analytics (GA4) のアクセス解析。
// VITE_GA_MEASUREMENT_ID が設定されていない場合は何もしない（未設定でもアプリは正常動作する）。
// このアプリはユーザー登録・ログインが無く、収集される情報はGoogleアナリティクスの
// 標準的なページビュー・イベント情報のみ（詳細はプライバシーポリシー参照）。
// ============================================================================

declare global {
  interface Window {
    dataLayer: unknown[];
  }
}

export function initAnalytics(): void {
  const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID;
  if (!measurementId || !import.meta.env.PROD) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  // gtag.js は dataLayer に積まれた「arguments オブジェクト」だけを命令として解釈する。
  // ...args（通常の配列）で push すると config 等が無視され、ページビューが一切送信されない。
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  }
  gtag('js', new Date());
  gtag('config', measurementId, {
    // プロジェクト名・用語などに個人情報は含まれないが、念のためIP末尾の匿名化はデフォルトのまま有効にする。
    anonymize_ip: true,
  });
}
