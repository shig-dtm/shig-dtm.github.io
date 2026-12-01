// ============================================================================
// guide/plugin.ts
// ビルド時に作曲ガイド・運営者情報・規約類（静的HTML）と sitemap.xml・robots.txt を dist に書き出す Vite プラグイン。
// 開発サーバー（vite dev）では /guide/ 配下へのアクセスにも同じHTMLを返す。
// ============================================================================

import type { Plugin } from 'vite';
import { ARTICLES, INDEX_PAGE } from './content';
import { SITE_PAGES } from './site-pages';
import { CATEGORY_LABEL, SITE_ORIGIN, escapeHtml, renderPage, type GuideCategory, type GuidePage, type PageEnv } from './render';

function allPages(): GuidePage[] {
  return [INDEX_PAGE, ...ARTICLES, ...SITE_PAGES];
}

export function renderGuideFiles(env: PageEnv): Record<string, string> {
  const files: Record<string, string> = {};
  files[`${INDEX_PAGE.path}index.html`] = renderPage(INDEX_PAGE, env, []);
  for (const article of ARTICLES) {
    // 同じカテゴリの記事を優先し、合計4本まで「ほかの解説」に出す
    const others = ARTICLES.filter((a) => a !== article);
    const related = [
      ...others.filter((a) => a.category === article.category),
      ...others.filter((a) => a.category !== article.category),
    ].slice(0, 4);
    files[`${article.path}index.html`] = renderPage(article, env, related);
  }
  for (const page of SITE_PAGES) {
    files[`${page.path}index.html`] = renderPage(page, env, []);
  }

  const urls = [
    `${SITE_ORIGIN}/`,
    ...allPages().map((p) => `${SITE_ORIGIN}/${p.path}`),
  ];
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}
</urlset>
`;
  files['robots.txt'] = `User-agent: *
Allow: /

Sitemap: ${SITE_ORIGIN}/sitemap.xml
`;
  return files;
}

/**
 * アプリのトップページ（index.html）の #root の後ろに置く、静的な紹介セクション。
 * アプリ本体は JavaScript で描画されるため、HTML だけを見るクローラー（検索エンジン・
 * AdSense の審査）にはページが空に見えてしまう。利用者にも同じ内容が見える形で
 * （アプリの下にスクロールすると表示される）、サイトの説明と記事への導線を置く。
 * 色はアプリのテーマ変数（src/index.css）を使い、ライト／ダーク切替に追従させる。
 */
export function renderAppIntroSection(): string {
  const order: GuideCategory[] = ['basics', 'progressions', 'production'];
  const groups = order
    .map((cat) => {
      const items = ARTICLES.filter((a) => a.category === cat)
        .map((a) => `<li><a href="./${a.path}">${escapeHtml(a.title.split('｜')[0].split('？')[0])}</a></li>`)
        .join('');
      return `<h3>${CATEGORY_LABEL[cat]}</h3><ul>${items}</ul>`;
    })
    .join('');
  return `<section id="app-intro" aria-labelledby="app-intro-title">
<style>
#app-intro{background:rgb(var(--color-surface-950));color:rgb(var(--color-slate-300));border-top:1px solid rgb(var(--color-surface-700));padding:32px 16px 40px;font-size:14px;line-height:1.85}
#app-intro .in{max-width:720px;margin:0 auto}
#app-intro h2{font-size:18px;color:rgb(var(--color-slate-100));margin:0 0 8px}
#app-intro h3{font-size:15px;color:rgb(var(--color-slate-100));margin:20px 0 4px}
#app-intro p,#app-intro ol,#app-intro ul{margin:0 0 12px}
#app-intro ul,#app-intro ol{padding-left:1.4em}
#app-intro ul{list-style:disc}
#app-intro ol{list-style:decimal}
#app-intro a{color:rgb(var(--color-cyan-accent))}
#app-intro .links{font-size:12px;color:rgb(var(--color-slate-500))}
</style>
<div class="in">
<h2 id="app-intro-title">DTM作曲支援ラボとは</h2>
<p>DTM作曲支援ラボは、DTM初心者・作曲初学者のための無料の作曲支援Webアプリです。「コード進行の作り方が分からない」「メロディに合う伴奏が思いつかない」「ドラムやベースをどう打ち込めばいいか分からない」といった悩みを、ワンクリックの操作で解消することを目指しています。登録は不要で、ブラウザだけで動作します。</p>
<h3>できること</h3>
<ul>
<li>「チル・Lo-Fi」「切ない・エモい」「Kawaii Future Bass」などの雰囲気を選ぶだけで、コード進行と伴奏を自動生成</li>
<li>王道進行・小室進行・丸サ進行・カノン進行を、好きなキーでそのまま生成</li>
<li>Intro・Aメロ・サビなど、1曲まるごとの構成を一括生成</li>
<li>メロディの打ち込みと、コードに対する当たり音（コードトーン・テンション・アボイド）の色分け表示</li>
<li>ドラム（8ビート・四つ打ち・ハーフタイム）、ベースライン、対旋律の自動生成</li>
<li>Cubase・Logic Pro・Studio One・Ableton Live・FL Studioなど、主要DAWで使えるMIDIファイルの書き出し</li>
</ul>
<h3>使い方</h3>
<ol>
<li>雰囲気タグや有名コード進行を選んで「生成する」を押す</li>
<li>再生ボタンで試聴し、気に入るまで生成し直したり、メロディ・ドラム・ベースを足したりする</li>
<li>MIDIファイルとして書き出し、お使いのDAWに読み込んで仕上げる</li>
</ol>
<h2 style="margin-top:28px">作曲ガイド</h2>
<p>コード進行の仕組みや打ち込みのコツを解説しています。コード進行の記事には全12キーのコード表を載せています。（<a href="./guide/">作曲ガイドの一覧</a>）</p>
${groups}
<p class="links" style="margin-top:24px"><a href="./about/">運営者情報・お問い合わせ</a> ・ <a href="./privacy/">プライバシーポリシー</a> ・ <a href="./terms/">利用規約・免責事項</a></p>
</div>
</section>`;
}

export function guidePagesPlugin(env: PageEnv): Plugin {
  return {
    name: 'guide-pages',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `<div id="root"></div>\n${renderAppIntroSection()}`);
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(renderGuideFiles(env))) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0].replace(/^\//, '');
        const files = renderGuideFiles({});
        const key = path.endsWith('/') || path === '' ? `${path}index.html` : path;
        const body = files[key] ?? files[`${path}/index.html`];
        if (!body || key === 'index.html') return next();
        res.setHeader('Content-Type', key.endsWith('.xml') ? 'application/xml' : key.endsWith('.txt') ? 'text/plain' : 'text/html; charset=utf-8');
        res.end(body);
      });
    },
  };
}
