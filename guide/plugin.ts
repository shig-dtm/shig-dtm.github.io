// ============================================================================
// guide/plugin.ts
// ビルド時に作曲ガイド（静的HTML）と sitemap.xml・robots.txt を dist に書き出す Vite プラグイン。
// 開発サーバー（vite dev）では /guide/ 配下へのアクセスにも同じHTMLを返す。
// ============================================================================

import type { Plugin } from 'vite';
import { ARTICLES, INDEX_PAGE } from './content';
import { SITE_ORIGIN, renderPage, type GuidePage, type PageEnv } from './render';

function allPages(): GuidePage[] {
  return [INDEX_PAGE, ...ARTICLES];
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

export function guidePagesPlugin(env: PageEnv): Plugin {
  return {
    name: 'guide-pages',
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
