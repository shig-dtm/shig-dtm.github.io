// ============================================================================
// scripts/generate-og.ts
// 作曲ガイド・運営者情報などの各ページと、アプリのトップページのOGP画像（1200×630 PNG）を
// public/og/ に生成する。記事を追加・タイトル変更したら `npm run og` を実行し、PNGもコミットする。
// 日本語フォントは実行環境のもの（macOSならヒラギノ）を使う。
// ============================================================================

import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { ARTICLES, INDEX_PAGE } from '../guide/content';
import { SITE_PAGES } from '../guide/site-pages';
import { TOOLS, TOOLS_INDEX_PAGE } from '../guide/tools';
import { ogImageFile, renderHomeOgHtml, renderOgHtml } from '../guide/og';

const publicDir = resolve(process.cwd(), 'public');

const targets: { file: string; html: string }[] = [
  { file: ogImageFile({ path: '' }), html: renderHomeOgHtml() },
  ...[INDEX_PAGE, ...ARTICLES, TOOLS_INDEX_PAGE, ...TOOLS.map((t) => t.page), ...SITE_PAGES].map((page) => ({ file: ogImageFile(page), html: renderOgHtml(page) })),
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const t of targets) {
  const out = resolve(publicDir, t.file);
  mkdirSync(dirname(out), { recursive: true });
  await page.setContent(t.html, { waitUntil: 'load' });
  await page.screenshot({ path: out, type: 'png' });
  console.log(`wrote ${t.file}`);
}
await browser.close();
