import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { applyTheme, getStoredTheme } from './lib/theme';
import { registerServiceWorker } from './lib/registerServiceWorker';
import { initErrorTracking } from './lib/monitoring/sentry';
import './index.css';

// Reactのレンダリング前に適用し、保存済みテーマと異なる一瞬の表示（フラッシュ）を防ぐ。
applyTheme(getStoredTheme());

// 開発サーバー(npm run dev)ではHMRとの相性が悪い（古いモジュールをキャッシュしてしまう）ため、
// 本番ビルド（npm run build → vite preview）でのみ登録する。
if (import.meta.env.PROD) {
  registerServiceWorker();
}

// どちらも対応する環境変数が未設定の場合は何もしない（本番公開まではアクセス解析・エラー
// トラッキングのどちらも動かない状態のまま安全に開発できる）。
initErrorTracking();
// Google Analytics は vite.config.ts の gaHtmlPlugin がビルド済み index.html に静的に埋め込む。

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
