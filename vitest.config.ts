import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    // guide/ はビルド時にNode上で動くコード（esbuild を使う plugin.ts など）なので Node 環境でテストする
    environmentMatchGlobs: [['guide/**', 'node']],
    include: ['src/**/*.test.ts', 'guide/**/*.test.ts'],
    globals: false,
  },
});
