// ============================================================================
// guide/og.ts
// 記事ごとのOGP画像（Xなどにリンクを貼ったときに大きく出る 1200×630 の画像）の元になるHTML。
// scripts/generate-og.ts がこのHTMLをブラウザ（Playwright）で描画してPNGにし、
// public/og/ に保存する（生成済みPNGはリポジトリに含め、CIのビルドでは生成しない）。
// 記事を追加したら `npm run og` で画像を作り直す。pages.test.ts が画像の有無を検査する。
// ============================================================================

import { CATEGORY_LABEL, SITE_NAME, escapeHtml, ogImageFile, type GuidePage } from './render';

export { ogImageFile };

interface OgChips {
  /** progression: 度数を矢印でつないで表示 / keywords: キーワードを並べて表示 */
  kind: 'progression' | 'keywords';
  items: string[];
}

// 度数は各記事の progressionStrip / keyTable と同じもの
const CHIPS: Record<string, OgChips> = {
  'guide/': { kind: 'keywords', items: ['コード進行', 'メロディ', 'ドラム', 'ベース', 'ジャンル別'] },
  'guide/degree/': { kind: 'keywords', items: ['I', 'IIm', 'IIIm', 'IV', 'V', 'VIm', 'VIIdim'] },
  'guide/oudou/': { kind: 'progression', items: ['IVM7', 'V7', 'IIIm7', 'VIm'] },
  'guide/komuro/': { kind: 'progression', items: ['VIm', 'IV', 'V', 'I'] },
  'guide/marusa/': { kind: 'progression', items: ['IVM7', 'III7', 'VIm7', 'Vm7', 'I7'] },
  'guide/canon/': { kind: 'progression', items: ['I', 'V', 'VIm', 'IIIm', 'IV', 'I', 'IV', 'V'] },
  'guide/secondary-dominant/': { kind: 'keywords', items: ['VI7', 'VII7', 'I7', 'II7', 'III7'] },
  'guide/borrowed-chords/': { kind: 'keywords', items: ['IVm', '♭III', '♭VI', '♭VII', 'IIm7(♭5)'] },
  'guide/kawaii-future-bass/': { kind: 'progression', items: ['IVM7', 'III7', 'VIm7', 'I7'] },
  'guide/lofi-chords/': { kind: 'progression', items: ['IIm7', 'V7', 'IM7'] },
  'guide/citypop-chords/': { kind: 'progression', items: ['IVM7', 'IIIm7', 'VIm7'] },
  'guide/chord-progression-basics/': { kind: 'keywords', items: ['キー', 'トニック', 'サブドミナント', 'ドミナント'] },
  'guide/slash-chords/': { kind: 'keywords', items: ['C/E', 'G/B', 'F/G', 'ペダルポイント'] },
  'guide/modulation/': { kind: 'keywords', items: ['半音上げ', '全音上げ', 'V7を挟む', '共通コード'] },
  'guide/melody-notes/': { kind: 'keywords', items: ['コードトーン', 'テンション', 'アボイドノート'] },
  'guide/drum-patterns/': { kind: 'keywords', items: ['8ビート', '四つ打ち', 'ハーフタイム', 'フィルイン'] },
  'tools/': { kind: 'keywords', items: ['移調', 'キー判定', 'スケール', 'ディレイ計算'] },
  'tools/transpose/': { kind: 'progression', items: ['C', 'D', 'E♭'] },
  'tools/key-finder/': { kind: 'keywords', items: ['FM7 G7 Em7 Am', 'キー：C'] },
  'tools/scale-chart/': { kind: 'keywords', items: ['メジャー', 'マイナー', 'ドリアン', 'ペンタ'] },
  'tools/delay-calc/': { kind: 'keywords', items: ['付点8分', '3連符', 'Hz', 'リバーブ'] },
  'guide/bassline/': { kind: 'keywords', items: ['ルート弾き', 'オクターブ・5度', 'アプローチ', '下降ライン'] },
};

/** タイトルを「見出し」と「副題」に分ける（最初の｜か？で区切る） */
function splitTitle(title: string): { main: string; sub: string } {
  const m = title.match(/^(.+?[？｜])(.*)$/);
  if (!m) return { main: title, sub: '' };
  return { main: m[1].replace(/｜$/, ''), sub: m[2] };
}

export function renderOgHtml(page: GuidePage): string {
  const { main, sub } = splitTitle(page.title);
  const chips = CHIPS[page.path];
  const label = page.category ? CATEGORY_LABEL[page.category] : page.path === 'guide/' ? '作曲ガイド' : page.path.startsWith('tools/') ? '便利ツール' : '';
  const chipsHtml = chips
    ? `<div class="chips ${chips.kind}">${chips.items
        .map((c) => `<span class="chip">${escapeHtml(c)}</span>`)
        .join(chips.kind === 'progression' ? '<span class="arrow">→</span>' : '')}</div>`
    : '';
  const mainSize = main.length > 13 ? 56 : 72;

  return `<!doctype html>
<html lang="ja"><head><meta charset="UTF-8">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1200px;height:630px}
body{font-family:"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;background:#0b1120;color:#f1f5f9;
  display:flex;flex-direction:column;padding:64px 72px 56px;position:relative;overflow:hidden}
body::before{content:"";position:absolute;inset:0;background:
  radial-gradient(circle at 92% 8%,rgba(34,211,238,.22),transparent 42%),
  radial-gradient(circle at 4% 100%,rgba(245,158,11,.14),transparent 40%)}
.top{position:relative;display:flex;align-items:center;gap:16px}
.label{font-size:26px;font-weight:700;color:#22d3ee;border:2px solid rgba(34,211,238,.6);border-radius:999px;padding:6px 22px}
.body{position:relative;flex:1;display:flex;flex-direction:column;justify-content:center;gap:22px}
h1{white-space:pre-line;font-size:${mainSize}px;font-weight:800;line-height:1.25;letter-spacing:.01em}
.sub{font-size:32px;font-weight:600;color:#cbd5e1;line-height:1.45}
.chips{display:flex;flex-wrap:wrap;align-items:center;gap:12px}
.chip{font-size:30px;font-weight:700;background:#1e293b;border:2px solid #334155;border-radius:12px;padding:8px 20px;color:#f1f5f9}
.progression .chip{color:#22d3ee;border-color:rgba(34,211,238,.5);font-family:"SF Mono",Menlo,monospace}
.arrow{font-size:28px;color:#64748b}
.foot{position:relative;display:flex;justify-content:space-between;align-items:flex-end}
.site{font-size:30px;font-weight:800}
.site small{display:block;font-size:20px;font-weight:600;color:#94a3b8;margin-top:4px}
.url{font-size:22px;color:#94a3b8}
.bar{position:absolute;left:0;right:0;bottom:0;height:10px;background:linear-gradient(90deg,#22d3ee,#f59e0b)}
</style></head>
<body>
<div class="top">${label ? `<span class="label">${escapeHtml(label)}</span>` : ''}</div>
<div class="body">
<h1>${escapeHtml(main)}</h1>
${sub ? `<p class="sub">${escapeHtml(sub)}</p>` : ''}
${chipsHtml}
</div>
<div class="foot"><div class="site">${SITE_NAME}<small>ブラウザで使える無料の作曲支援ツール</small></div><div class="url">shig-dtm.github.io</div></div>
<div class="bar"></div>
</body></html>`;
}

/** アプリのトップページ用 */
export function renderHomeOgHtml(): string {
  return renderOgHtml({
    path: '',
    title: 'コード進行を自動生成して\nMIDIでDAWへ',
    description: '',
    summary: '',
    published: '',
    body: '',
  }).replace(
    '<div class="top"></div>',
    '<div class="top"><span class="label">作曲支援アプリ</span></div>'
  ).replace(
    '</h1>',
    '</h1><div class="chips keywords"><span class="chip">雰囲気から生成</span><span class="chip">有名進行</span><span class="chip">伴奏・ドラム・ベース</span><span class="chip">登録不要</span></div>'
  );
}
