// ============================================================================
// guide/render.ts
// 解説ページ（静的HTML）の共通テンプレートと、記事本文で使う部品（コード表など）。
// React アプリとは独立した素の HTML として出力するので、検索エンジンが JavaScript を
// 実行しなくても本文を読める。GA4・AdSense のタグも、設定されている場合だけ静的に埋め込む。
// ============================================================================

import {
  TWELVE_MAJOR_KEYS,
  chordName,
  degreeLabel,
  keyName,
  relativeMinorName,
  type ProgressionStep,
} from './theory';

export const SITE_ORIGIN = 'https://shig-dtm.github.io';
export const SITE_NAME = 'DTM作曲支援ラボ';

export interface PageEnv {
  gaMeasurementId?: string;
  adsenseClientId?: string;
}

/** OGP画像のパス（public/ 配下。例: guide/oudou/ → og/guide-oudou.png）。画像は scripts/generate-og.ts で生成 */
export function ogImageFile(page: Pick<GuidePage, 'path'>): string {
  const slug = page.path.replace(/\/$/, '').replace(/\//g, '-') || 'home';
  return `og/${slug}.png`;
}

export interface GuidePage {
  /** 出力パス（例: "guide/oudou/"）。末尾スラッシュ付きのディレクトリ形式 */
  path: string;
  title: string;
  description: string;
  /** 一覧ページ用の短い説明 */
  summary: string;
  published: string;
  /** 最終更新日（YYYY-MM-DD）。本文を直したときに設定し、無ければ published を使う */
  updated?: string;
  /**
   * 検索エンジンに載せないページ（404 ページ）。canonical・og:url を出さず robots noindex を付ける。
   * 404.html は存在しない任意の URL で返されるため、URL を特定できない
   */
  noindex?: boolean;
  /** 一覧ページでのカテゴリ（記事のみ） */
  category?: GuideCategory;
  body: string;
  /**
   * 便利ツールのページ（tools/◯◯/）が読み込むスクリプト（/ から始まる絶対パス）。
   * ツールの app.ts を plugin.ts がビルド時に esbuild で1ファイルにまとめて出力する
   */
  scripts?: string[];
  /** そのページだけで使う追加のCSS（ツールの入力欄・結果表示など） */
  extraStyle?: string;
}

export type GuideCategory = 'basics' | 'progressions' | 'production';

export const CATEGORY_LABEL: Record<GuideCategory, string> = {
  basics: 'コード・メロディの基礎',
  progressions: '有名コード進行',
  production: '打ち込み・ジャンル別の作り方',
};

/** sitemap の lastmod や Article の dateModified に使う最終更新日 */
export function lastModified(page: Pick<GuidePage, 'published' | 'updated'>): string {
  return page.updated ?? page.published;
}

/**
 * パンくずに出す記事名。直下の h1 と同じ長いタイトルを繰り返さないよう、
 * 一覧のカードと同じく「｜」「？」以降のサブタイトルを落とす（例: 「王道進行とは」）
 */
function shortTitle(page: GuidePage): string {
  return page.title.split('｜')[0].split('？')[0];
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------------------------------------------------------------------
// 記事本文用の部品
// ---------------------------------------------------------------------------

/** 度数とCキーでの例を並べた、進行の流れを示す帯 */
export function progressionStrip(steps: ProgressionStep[], bars?: number[][]): string {
  const c = TWELVE_MAJOR_KEYS[0];
  const groups = bars ?? steps.map((_, i) => [i]);
  const cells = groups
    .map(
      (indices) =>
        `<div class="bar">${indices
          .map(
            (i) =>
              `<div class="chord"><span class="deg">${degreeLabel(steps[i])}</span><span class="name">${chordName(
                c,
                steps[i]
              )}</span></div>`
          )
          .join('')}</div>`
    )
    .join('');
  return `<div class="strip" role="img" aria-label="キーCでの進行: ${steps
    .map((s) => chordName(c, s))
    .join(' → ')}">${cells}</div>`;
}

/** 全12キーでのコード表 */
export function keyTable(steps: ProgressionStep[], caption: string): string {
  const head = steps.map((s) => `<th scope="col">${degreeLabel(s)}</th>`).join('');
  const rows = TWELVE_MAJOR_KEYS.map((key) => {
    const cells = steps.map((s) => `<td>${chordName(key, s)}</td>`).join('');
    return `<tr><th scope="row">${keyName(key)}<span class="minor">（${relativeMinorName(key)}）</span></th>${cells}</tr>`;
  }).join('');
  return `<div class="table-wrap"><table><caption>${escapeHtml(
    caption
  )}</caption><thead><tr><th scope="col">キー</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

/** ツールへの誘導ボックス */
/**
 * 記事末尾の「ツールで試す」案内。
 * tryIt を渡すと、その進行・雰囲気を選んだ状態でツールが開くリンクになる（アプリ側は src/lib/deepLink.ts が読む）。
 *   { progression: 'oudou' } → 「有名進行から生成」タブで王道進行を選択
 *   { mood: 'lofi_chill' }   → 「雰囲気から生成」タブでその雰囲気を選択
 */
export function toolCta(
  text: string,
  tryIt?: { label: string } & ({ progression: string } | { mood: string }),
): string {
  if (!tryIt) {
    return `<aside class="cta"><p>${text}</p><a class="button" href="/?utm_source=guide">${SITE_NAME}を開く（無料）</a></aside>`;
  }
  const param = 'progression' in tryIt ? `progression=${tryIt.progression}` : `mood=${tryIt.mood}`;
  return `<aside class="cta"><p>${text}</p><a class="button" href="/?${param}&amp;utm_source=guide">${escapeHtml(tryIt.label)}をツールで試す（無料）</a></aside>`;
}

/**
 * ドラムの打ち込み位置を示すグリッド（1小節・8分音符8マス）。
 * hits は8文字で、'x' = 打つ、'o' = オープンハイハットなど別の音、'.' = 休み。
 */
export function drumGrid(caption: string, rows: { name: string; hits: string }[]): string {
  const counts = ['1', '&', '2', '&', '3', '&', '4', '&'];
  const head = counts.map((c) => `<th scope="col">${c}</th>`).join('');
  const body = rows
    .map(
      (r) =>
        `<tr><th scope="row">${escapeHtml(r.name)}</th>${r.hits
          .split('')
          .map((h) => `<td>${h === 'x' ? '●' : h === 'o' ? '○' : ''}</td>`)
          .join('')}</tr>`
    )
    .join('');
  return `<div class="table-wrap"><table class="grid"><caption>${escapeHtml(
    caption
  )}</caption><thead><tr><th scope="col">パート</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/**
 * 記事の途中に置く、便利ツール（/tools/◯◯/）への小さな案内。
 *   href   … ツールのパス（例: '/tools/key-finder/'）
 *   params … URL に付ける値（例: { chords: 'C F Fm C' }）。エンコードと &amp; の処理はここで行う
 *   name   … ツール名（リンクの文字）
 *   text   … 説明（HTML 可）
 */
export function relatedTool(opts: { href: string; params?: Record<string, string>; name: string; text: string }): string {
  const query = Object.entries(opts.params ?? {})
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&amp;');
  const href = query ? `${opts.href}?${query}` : opts.href;
  return `<aside class="tool-link"><span class="tool-link-label">便利ツール</span><p><a href="${href}">${escapeHtml(
    opts.name
  )}</a>：${opts.text}</p></aside>`;
}

export function note(html: string): string {
  return `<aside class="note">${html}</aside>`;
}

// ---------------------------------------------------------------------------
// ページ全体
// ---------------------------------------------------------------------------

const STYLE = `
:root{--bg:#f8fafc;--surface:#ffffff;--surface-2:#f1f5f9;--border:#e2e8f0;--text:#0f172a;--muted:#475569;--accent:#0891b2;--accent-ink:#ffffff;--accent-soft:#ecfeff;--amber-soft:#fffbeb;--amber:#b45309}
@media (prefers-color-scheme:dark){:root{--bg:#0b1120;--surface:#0f172a;--surface-2:#1e293b;--border:#334155;--text:#f1f5f9;--muted:#94a3b8;--accent:#22d3ee;--accent-ink:#0b1120;--accent-soft:#0e2a33;--amber-soft:#2a1f0a;--amber:#f59e0b}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif;line-height:1.85;font-size:16px;-webkit-text-size-adjust:100%}
a{color:var(--accent)}
.site-header{border-bottom:1px solid var(--border);background:var(--surface)}
.site-header .inner{max-width:760px;margin:0 auto;padding:10px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px}
.brand{font-weight:700;color:var(--text);text-decoration:none;font-size:15px}
.brand small{display:block;font-weight:400;color:var(--muted);font-size:11px;line-height:1.3}
.header-cta{flex-shrink:0;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:700;font-size:13px;padding:7px 12px;border-radius:999px}
main{max-width:760px;margin:0 auto;padding:20px 16px 48px}
.crumbs{font-size:12px;color:var(--muted);margin-bottom:8px}
.crumbs a{color:var(--muted)}
h1{font-size:26px;line-height:1.4;margin:0 0 8px}
.lead{color:var(--muted);margin:0 0 24px}
h2{font-size:20px;line-height:1.5;margin:40px 0 12px;padding-bottom:6px;border-bottom:2px solid var(--border)}
h3{font-size:17px;margin:28px 0 8px}
p,ul,ol{margin:0 0 16px}
li{margin-bottom:4px}
strong{font-weight:700}
code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--surface-2);padding:1px 5px;border-radius:4px;font-size:.92em}
.strip{display:flex;flex-wrap:wrap;gap:6px;margin:16px 0 20px}
.bar{display:flex;gap:4px;border:1px solid var(--border);background:var(--surface);border-radius:10px;padding:6px}
.chord{min-width:64px;text-align:center;padding:4px 6px;border-radius:6px;background:var(--surface-2)}
.chord .deg{display:block;font-size:12px;color:var(--muted);line-height:1.4}
.chord .name{display:block;font-weight:700;font-size:17px;line-height:1.4}
.table-wrap{overflow-x:auto;margin:12px 0 20px;border:1px solid var(--border);border-radius:10px;background:var(--surface)}
table{border-collapse:collapse;width:100%;font-size:14px;white-space:nowrap}
caption{text-align:left;padding:10px 12px 4px;font-size:13px;color:var(--muted)}
th,td{padding:7px 12px;border-top:1px solid var(--border);text-align:left}
thead th{font-size:12px;color:var(--muted);font-weight:600}
tbody th{font-weight:700}
.grid td{text-align:center;min-width:30px;color:var(--accent);font-size:15px;padding:7px 6px}
.grid thead th:not(:first-child){text-align:center;padding:7px 6px}
.minor{font-weight:400;color:var(--muted);font-size:12px}
.note{background:var(--amber-soft);border-left:4px solid var(--amber);padding:12px 14px;border-radius:6px;margin:16px 0;font-size:15px}
.note p:last-child{margin-bottom:0}
.tool-link{display:flex;align-items:baseline;gap:10px;background:var(--surface);border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:6px;padding:10px 14px;margin:16px 0;font-size:15px;line-height:1.7}
.tool-link p{margin:0}
.tool-link a{font-weight:700}
.tool-link-label{flex-shrink:0;font-size:11px;font-weight:700;color:var(--accent);background:var(--accent-soft);border-radius:999px;padding:1px 8px;line-height:1.7}
.cta{background:var(--accent-soft);border:1px solid var(--accent);border-radius:12px;padding:16px;margin:32px 0;text-align:center}
.cta p{margin:0 0 12px}
.button{display:inline-block;background:var(--accent);color:var(--accent-ink);font-weight:700;text-decoration:none;padding:10px 18px;border-radius:999px}
.card-list{list-style:none;padding:0;display:grid;gap:12px}
.card-list a{display:block;text-decoration:none;color:var(--text);background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:14px 16px}
.card-list a:hover{border-color:var(--accent)}
.card-list .t{display:block;font-weight:700;color:var(--accent);margin-bottom:2px}
.card-list .d{display:block;font-size:14px;color:var(--muted);line-height:1.6}
.related{margin-top:40px}
.site-footer{border-top:1px solid var(--border);color:var(--muted);font-size:12px;text-align:center;padding:20px 16px}
.site-footer a{color:var(--muted)}
@media (max-width:480px){h1{font-size:22px}h2{font-size:18px}.chord{min-width:56px}.chord .name{font-size:15px}.tool-link{flex-direction:column;align-items:flex-start;gap:4px}}
`;

function gaSnippet(id: string): string {
  // gtag.js は dataLayer に積まれた arguments オブジェクトだけを解釈するため、公式スニペットの形のまま使う
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});</script>`;
}

function adsenseSnippet(clientId: string): string {
  return `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}" crossorigin="anonymous"></script>`;
}

export function renderPage(page: GuidePage, env: PageEnv, related: GuidePage[]): string {
  const url = `${SITE_ORIGIN}/${page.path}`;
  const isIndex = page.path === 'guide/';
  const isGuideArticle = page.path.startsWith('guide/') && !isIndex;
  const isToolsIndex = page.path === 'tools/';
  const isTool = page.path.startsWith('tools/') && !isToolsIndex;
  const ogImage = `${SITE_ORIGIN}/${ogImageFile(page)}`;

  // パンくず（表示用とBreadcrumbList構造化データで同じ並びを使い、食い違わないようにする）。
  // path が null の項目は現在のページで、リンクにしない
  const trail: { name: string; path: string | null }[] = [{ name: SITE_NAME, path: '' }];
  if (isIndex) trail.push({ name: '作曲ガイド', path: null });
  else if (isToolsIndex) trail.push({ name: '便利ツール', path: null });
  else if (isTool) trail.push({ name: '便利ツール', path: 'tools/' }, { name: shortTitle(page), path: null });
  else if (isGuideArticle) trail.push({ name: '作曲ガイド', path: 'guide/' }, { name: shortTitle(page), path: null });
  else trail.push({ name: shortTitle(page), path: null });

  const graph: Record<string, unknown>[] = [];
  if (isGuideArticle) {
    graph.push({
      '@type': 'Article',
      headline: page.title,
      description: page.description,
      datePublished: page.published,
      dateModified: lastModified(page),
      image: ogImage,
      mainEntityOfPage: url,
      publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    });
  }
  if (isTool) {
    // 無料で使えるWebツールであることを検索エンジンに伝える
    graph.push({
      '@type': 'WebApplication',
      name: shortTitle(page),
      description: page.description,
      url,
      image: ogImage,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'JPY' },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    });
  }
  if (!page.noindex) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        // 最後（現在のページ）は item 省略可だが、URL が分かっているので明示しておく
        item: `${SITE_ORIGIN}/${c.path ?? page.path}`,
      })),
    });
  }
  const jsonLd = graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;

  const relatedHtml = related.length
    ? `<section class="related"><h2>${isTool ? 'ほかのツール' : 'ほかの解説'}</h2><ul class="card-list">${related
        .map(
          (r) =>
            `<li><a href="/${r.path}"><span class="t">${escapeHtml(r.title)}</span><span class="d">${escapeHtml(
              r.summary
            )}</span></a></li>`
        )
        .join('')}</ul></section>`
    : '';

  const crumbs = `<nav class="crumbs" aria-label="パンくずリスト">${trail
    .map((c) =>
      c.path === null
        ? `<span aria-current="page">${escapeHtml(c.name)}</span>`
        : `<a href="/${c.path}">${escapeHtml(c.name)}</a>`
    )
    .join(' › ')}</nav>`;

  // 404 ページは任意の URL で返されるので canonical・og:url を出さない（誤った URL を正規化させない）
  const urlMeta = page.noindex
    ? '<meta name="robots" content="noindex">'
    : `<link rel="canonical" href="${url}">`;

  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
${env.adsenseClientId ? adsenseSnippet(env.adsenseClientId) : ''}
<title>${escapeHtml(page.title)}｜${SITE_NAME}</title>
<meta name="description" content="${escapeHtml(page.description)}">
${urlMeta}
<meta name="theme-color" content="#0b1120">
<meta property="og:type" content="${isGuideArticle ? 'article' : 'website'}">
<meta property="og:title" content="${escapeHtml(page.title)}">
<meta property="og:description" content="${escapeHtml(page.description)}">
${page.noindex ? '' : `<meta property="og:url" content="${url}">\n`}<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:site_name" content="${SITE_NAME}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/icons/icon.svg">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
${env.gaMeasurementId ? gaSnippet(env.gaMeasurementId) : ''}
<style>${STYLE}${page.extraStyle ?? ''}</style>
</head>
<body>
<header class="site-header"><div class="inner">
<a class="brand" href="/guide/">${SITE_NAME}<small>作曲ガイド</small></a>
<a class="header-cta" href="/?utm_source=guide_header">ツールを使う</a>
</div></header>
<main>
${crumbs}
<article>
<h1>${escapeHtml(page.title)}</h1>
${page.body}
</article>
${relatedHtml}
</main>
<footer class="site-footer">
<p><a href="/">${SITE_NAME}</a>：コード進行の自動生成からMIDI書き出しまで、ブラウザだけで使える無料の作曲支援ツール</p>
<p><a href="/guide/">作曲ガイド</a> ・ <a href="/tools/">便利ツール</a> ・ <a href="/about/">運営者情報・お問い合わせ</a> ・ <a href="/privacy/">プライバシーポリシー</a> ・ <a href="/terms/">利用規約・免責事項</a></p>
</footer>
${(page.scripts ?? []).map((src) => `<script src="${src}" defer></script>`).join('\n')}
</body>
</html>
`;
}
