import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { guidePagesPlugin } from './guide/plugin';

/**
 * VITE_ADSENSE_CLIENT_ID が設定されている場合のみ、Google AdSenseのスクリプトタグを
 * index.htmlへ静的に挿入する。
 * JavaScriptでの動的挿入（document.createElement('script')）ではなく、ビルド済みHTMLに
 * 直接タグとして存在させているのは、AdSenseの所有権確認クローラが動的注入を検出できず
 * 「サイトの所有権を確認できませんでした」になることがあるため。
 * 未設定時はタグ自体を出力しないので、ads未設定の開発環境・フォーク先では
 * 空のclientパラメータによるコンソールエラーが出ない。
 */
function adsenseHtmlPlugin(clientId: string | undefined): Plugin {
  return {
    name: 'adsense-html',
    transformIndexHtml() {
      if (!clientId) return [];
      return [
        {
          tag: 'script',
          injectTo: 'head-prepend',
          attrs: {
            async: true,
            crossorigin: 'anonymous',
            src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`,
          },
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    // GitHub Pagesのようなリポジトリ名サブパス配下への公開でも動くよう、
    // 絶対パス('/')ではなく相対パスでビルドする（リポジトリ名変更にも強い）。
    base: './',
    plugins: [
      react(),
      adsenseHtmlPlugin(env.VITE_ADSENSE_CLIENT_ID),
      // 作曲ガイド（検索流入用の静的な解説ページ）と sitemap.xml・robots.txt を出力する
      guidePagesPlugin({
        gaMeasurementId: env.VITE_GA_MEASUREMENT_ID,
        adsenseClientId: env.VITE_ADSENSE_CLIENT_ID,
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      host: '0.0.0.0',
      port: 4174,
      strictPort: true,
    },
    preview: {
      host: '0.0.0.0',
      port: 4174,
      strictPort: true,
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
      rollupOptions: {
        output: {
          // バンドルサイズ対策: 更新頻度の低い大きめの依存ライブラリ（Tone.js等の
          // オーディオエンジン、React本体、アイコンライブラリ）を独立したチャンクへ分離する。
          // アプリ本体のコード変更時にこれらを再ダウンロードさせずに済み、
          // 単一の巨大なJSチャンクという警告も解消する。
          manualChunks(id) {
            if (id.includes('node_modules/tone/')) return 'vendor-tone';
            if (id.includes('node_modules/react-dom/') || id.includes('node_modules/react/')) return 'vendor-react';
            if (id.includes('node_modules/lucide-react/')) return 'vendor-icons';
          },
        },
      },
    },
  };
});
