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

/**
 * VITE_GA_MEASUREMENT_ID が設定されている本番ビルドでのみ、GA4 の公式スニペットを
 * index.html の <head> に静的に挿入する。
 * 以前は main.tsx から JavaScript で動的に読み込んでいたが、Google Search Console の
 * 「Google アナリティクスで所有権を確認」はHTMLに直接書かれたタグしか検出できないため、
 * AdSense と同じく静的タグにしている。開発サーバーでは計測しない。
 */
function gaHtmlPlugin(measurementId: string | undefined, isBuild: boolean): Plugin {
  return {
    name: 'ga-html',
    transformIndexHtml() {
      if (!isBuild || !measurementId) return [];
      if (!/^G-[A-Z0-9]+$/.test(measurementId)) throw new Error(`Invalid VITE_GA_MEASUREMENT_ID: ${measurementId}`);
      return [
        {
          tag: 'script',
          injectTo: 'head',
          attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${measurementId}` },
        },
        {
          tag: 'script',
          injectTo: 'head',
          // gtag.js は dataLayer に積まれた arguments オブジェクトだけを解釈するため、公式スニペットの形のまま使う
          children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${measurementId}',{anonymize_ip:true});`,
        },
      ];
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    // GitHub Pagesのようなリポジトリ名サブパス配下への公開でも動くよう、
    // 絶対パス('/')ではなく相対パスでビルドする（リポジトリ名変更にも強い）。
    base: './',
    plugins: [
      react(),
      adsenseHtmlPlugin(env.VITE_ADSENSE_CLIENT_ID),
      gaHtmlPlugin(env.VITE_GA_MEASUREMENT_ID, command === 'build'),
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
