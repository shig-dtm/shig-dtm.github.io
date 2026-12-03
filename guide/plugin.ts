// ============================================================================
// guide/plugin.ts
// ビルド時に作曲ガイド・運営者情報・規約類（静的HTML）と sitemap.xml・robots.txt を dist に書き出す Vite プラグイン。
// 開発サーバー（vite dev）では /guide/ 配下へのアクセスにも同じHTMLを返す。
// ============================================================================

import { fileURLToPath } from 'node:url';
import { build as esbuild } from 'esbuild';
import type { Plugin } from 'vite';
import { ARTICLES, CATEGORY_ORDER, INDEX_PAGE, articleCard } from './content';
import { SITE_PAGES } from './site-pages';
import { TOOLS, TOOLS_INDEX_PAGE } from './tools';
import {
  CATEGORY_LABEL,
  SITE_NAME,
  SITE_ORIGIN,
  escapeHtml,
  lastModified,
  renderPage,
  toolCta,
  type GuideCategory,
  type GuidePage,
  type PageEnv,
} from './render';

function allPages(): GuidePage[] {
  return [INDEX_PAGE, ...ARTICLES, TOOLS_INDEX_PAGE, ...TOOLS.map((t) => t.page), ...SITE_PAGES];
}

/**
 * 便利ツールの画面の処理（guide/tools/<id>/app.ts）を、ブラウザでそのまま読める1つのJSにまとめる。
 * ツールのページは静的HTMLなので Vite のアプリ本体のバンドルには含めず、ページごとに小さく出力する
 */
export async function bundleToolScript(id: string, minify = true): Promise<string> {
  const result = await esbuild({
    entryPoints: [fileURLToPath(new URL(`./tools/${id}/app.ts`, import.meta.url))],
    bundle: true,
    write: false,
    format: 'iife',
    target: 'es2019',
    minify,
    legalComments: 'none',
  });
  return result.outputFiles[0].text;
}

/**
 * 404 ページ。GitHub Pages は存在しない URL に対してルートの 404.html を返すので、
 * 迷い込んだ利用者をツールと記事一覧へ戻す。任意の階層の URL で返されるため、
 * リンクはすべて / から始まる絶対パスにしている（renderPage と articleCard も同様）。
 * path を '' にしているのは OGP 画像にトップページの画像（og/home.png）を使うため。
 */
export const NOT_FOUND_PAGE: GuidePage = {
  path: '',
  title: 'ページが見つかりません',
  description: `お探しのページは見つかりませんでした。${SITE_NAME}のツールや作曲ガイドの記事一覧からお探しください。`,
  summary: '',
  published: '',
  noindex: true,
  body: `
<p class="lead">お探しのページは見つかりませんでした。URLが間違っているか、ページが移動・削除された可能性があります。</p>
<p><a href="/">${SITE_NAME}（作曲支援ツール）</a>のトップページか、<a href="/guide/">作曲ガイドの一覧</a>からお探しください。</p>
${CATEGORY_ORDER.map(
  (cat) =>
    `<h2>${CATEGORY_LABEL[cat]}</h2>\n<ul class="card-list">\n${ARTICLES.filter((a) => a.category === cat)
      .map(articleCard)
      .join('\n')}\n</ul>`
).join('\n')}
${toolCta('コード進行の自動生成やMIDI書き出しは、ツール本体から使えます。')}
`,
};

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
  files[`${TOOLS_INDEX_PAGE.path}index.html`] = renderPage(TOOLS_INDEX_PAGE, env, []);
  for (const t of TOOLS) {
    // 「ほかのツール」として残りのツールを並べる（記事の「ほかの解説」と同じ枠を使う）
    const others = TOOLS.filter((x) => x !== t).map((x) => ({ ...x.page, title: x.name }));
    files[`${t.page.path}index.html`] = renderPage(t.page, env, others);
  }

  // AdSense はコンテンツの無いページ（エラーページ等）への広告掲載を認めていないため、404 には広告タグを入れない
  files['404.html'] = renderPage(NOT_FOUND_PAGE, { gaMeasurementId: env.gaMeasurementId }, []);

  // lastmod は YYYY-MM-DD 形式なので文字列比較で新旧が判定できる。
  // アプリのトップ（/）はページ側に日付を持たないため、全ページ中の最新日付を使う
  const pages = allPages();
  const newest = pages.map(lastModified).reduce((a, b) => (a > b ? a : b));
  const urls = [
    { loc: `${SITE_ORIGIN}/`, lastmod: newest },
    ...pages.map((p) => ({ loc: `${SITE_ORIGIN}/${p.path}`, lastmod: lastModified(p) })),
  ];
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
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
<p>DTM作曲支援ラボは、「メロディは浮かぶけど、コードが付けられない」という人のための無料の作曲支援Webアプリです。雰囲気や有名コード進行を選ぶだけで、コード進行・伴奏・ドラム・ベースを自動生成します。度数表記やコードトーンの色分け、用語解説、作曲ガイドの記事で「なぜこの響きになるのか」を確かめながら作れるので、作りながら少しずつ理論にも慣れていけます。できあがったフレーズはMIDIファイルとして書き出し、お使いのDAWで仕上げられます。登録は不要で、ブラウザだけで動作します。</p>
<h3>こんな人におすすめ</h3>
<ul>
<li>鼻歌でメロディは作れるけど、コードや伴奏をどう付ければいいか分からない</li>
<li>コード進行の定番パターンを、実際に音で聴きながら覚えたい</li>
<li>ドラムやベースの打ち込みの「たたき台」がほしい</li>
</ul>
<h3>できること</h3>
<ul>
<li>「チル・Lo-Fi」「切ない・エモい」「Kawaii Future Bass」などの雰囲気を選ぶだけで、コード進行と伴奏を自動生成</li>
<li>王道進行・小室進行・丸サ進行・カノン進行を、好きなキーでそのまま生成（度数表記つき）</li>
<li>ドラム（8ビート・四つ打ち・ハーフタイム）、ベースライン、対旋律の自動生成</li>
<li>Intro・Aメロ・サビなど、1曲まるごとの構成を一括生成</li>
<li>Cubase・Logic Pro・Studio One・Ableton Live・FL Studioなど、主要DAWで使えるMIDIファイルの書き出し</li>
<li>メロディを打ち込んで、コードに対する当たり音（コードトーン・テンション・アボイド）を色分けで確認</li>
</ul>
<h3>使い方</h3>
<ol>
<li>思いついたメロディは、まずスマホのボイスメモなどに鼻歌で録っておく</li>
<li>このアプリで雰囲気タグや有名コード進行を選んで「生成する」を押し、再生してメロディに合いそうな進行を探す</li>
<li>気に入るまで生成し直したり、ドラム・ベースを足したりする。メロディを打ち込めば、コードとの相性も色分けで確かめられる</li>
<li>MIDIファイルとして書き出し、お使いのDAWに読み込んで仕上げる</li>
</ol>
<h3>ボイスメモやスマホのDAWとの使い分け</h3>
<p>メロディを忘れないうちに残すなら、ボイスメモやスマホのDAWがいちばん手軽です。このアプリはメロディの記録ではなく、その後の「コードと伴奏を付ける」段階を手伝うためのものです。鼻歌はボイスメモに、コードと伴奏はこのアプリで、仕上げはMIDIでDAWへ、という組み合わせで使うのがおすすめです。</p>
<h2 style="margin-top:28px">作曲ガイド</h2>
<p>コード進行の仕組みや打ち込みのコツを解説しています。コード進行の記事には全12キーのコード表を載せています。（<a href="./guide/">作曲ガイドの一覧</a>）</p>
${groups}
<h2 style="margin-top:28px">便利ツール</h2>
<p>移調やキー判定、ディレイタイムの計算など、作曲・打ち込み中にさっと使えるツールです。（<a href="./tools/">便利ツールの一覧</a>）</p>
<ul>${TOOLS.map((t) => `<li><a href="./${t.page.path}">${escapeHtml(t.name)}</a></li>`).join('')}</ul>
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
    async generateBundle() {
      for (const [fileName, source] of Object.entries(renderGuideFiles(env))) {
        this.emitFile({ type: 'asset', fileName, source });
      }
      for (const t of TOOLS) {
        this.emitFile({ type: 'asset', fileName: `tools/${t.id}/app.js`, source: await bundleToolScript(t.id) });
      }
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0].replace(/^\//, '');
        const toolJs = path.match(/^tools\/([a-z0-9-]+)\/app\.js$/);
        if (toolJs && TOOLS.some((t) => t.id === toolJs[1])) {
          // 開発中は毎回ビルドし直して、app.ts の変更をすぐ反映する
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
          res.end(await bundleToolScript(toolJs[1], false));
          return;
        }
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
