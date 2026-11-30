import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pagesのようなリポジトリ名サブパス配下への公開でも動くよう、
  // 絶対パス('/')ではなく相対パスでビルドする（リポジトリ名変更にも強い）。
  base: './',
  plugins: [react()],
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
});
