import { describe, expect, it } from 'vitest';
import { renderGuideFiles } from './plugin';
import { ARTICLES } from './content';
import { SITE_PAGES } from './site-pages';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { INDEX_PAGE } from './content';
import { ogImageFile } from './render';
import { TOOLS } from './tools';
import { parseDeepLink } from '../src/lib/deepLink';
import { findKey, keyName } from './tools/key-finder/logic';

describe('guide pages', () => {
  const files = renderGuideFiles({});

  it('emits an index page for every article plus sitemap and robots', () => {
    for (const a of ARTICLES) expect(files[`${a.path}index.html`]).toBeDefined();
    expect(files['guide/index.html']).toBeDefined();
    expect(files['sitemap.xml']).toContain('/guide/kawaii-future-bass/');
    expect(files['robots.txt']).toContain('Sitemap:');
    for (const p of SITE_PAGES) expect(files[`${p.path}index.html`]).toBeDefined();
  });

  it('privacy policy carries the AdSense-required cookie disclosures', () => {
    const html = files['privacy/index.html'];
    expect(html).toContain('https://adssettings.google.com/');
    expect(html).toContain('https://www.aboutads.info/');
    expect(html).toContain('https://policies.google.com/technologies/partner-sites');
  });

  it('has unique paths and a category on every article', () => {
    expect(new Set(ARTICLES.map((a) => a.path)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) expect(a.category).toBeDefined();
  });

  // 内部リンク（/guide/… /about/ など）の行き先が出力ファイルに存在するかを確かめる
  function expectInternalLinksResolve(name: string, html: string) {
    for (const [, target] of html.matchAll(/href="\/((?:guide|tools|about|privacy|terms)\/[^"#?]*)"/g)) {
      expect(files[`${target}index.html`], `${name} → /${target}`).toBeDefined();
    }
  }

  it('only links to guide pages that exist', () => {
    for (const [name, html] of Object.entries(files)) {
      if (!name.endsWith('.html')) continue;
      expectInternalLinksResolve(name, html);
    }
  });

  it('articles carry Article and BreadcrumbList JSON-LD matching the crumbs', () => {
    const html = files['guide/oudou/index.html'];
    const m = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    expect(m).not.toBeNull();
    const data = JSON.parse(m![1]);
    const graph: Record<string, any>[] = data['@graph'];
    const article = graph.find((n) => n['@type'] === 'Article')!;
    expect(article.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(article.image).toBe('https://shig-dtm.github.io/og/guide-oudou.png');
    const items = graph.find((n) => n['@type'] === 'BreadcrumbList')!.itemListElement;
    expect(items.map((i: any) => i.position)).toEqual([1, 2, 3]);
    expect(items.map((i: any) => i.item)).toEqual([
      'https://shig-dtm.github.io/',
      'https://shig-dtm.github.io/guide/',
      'https://shig-dtm.github.io/guide/oudou/',
    ]);
    // 表示されるパンくずにも同じ名前が並んでいる
    const nav = html.match(/<nav class="crumbs"[^>]*>(.*?)<\/nav>/s)![1];
    for (const i of items) expect(nav).toContain(i.name);
    for (const p of [INDEX_PAGE, ...SITE_PAGES]) expect(files[`${p.path}index.html`]).toContain('"BreadcrumbList"');
  });

  it('sitemap has a lastmod for every url', () => {
    const xml = files['sitemap.xml'];
    const urls = [...xml.matchAll(/<url>(.*?)<\/url>/g)].map((m) => m[1]);
    expect(urls.length).toBe(1 + 1 + ARTICLES.length + 1 + TOOLS.length + SITE_PAGES.length);
    for (const u of urls) expect(u, u).toMatch(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  });

  it('emits a noindex 404 page that is not in the sitemap and whose links resolve', () => {
    const html = files['404.html'];
    expect(html).toBeDefined();
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).not.toContain('rel="canonical"');
    expect(html).toContain('見つかりません');
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/guide/"');
    for (const a of ARTICLES) expect(html).toContain(`href="/${a.path}"`);
    expect(files['sitemap.xml']).not.toContain('404');
    // 任意の階層の URL で返されるので、相対リンクがあってはいけない
    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) expect(href, href).toMatch(/^(\/|https:|mailto:)/);
    expectInternalLinksResolve('404.html', html);
  });

  it('every page has a generated OGP image (run `npm run og` after adding a page)', () => {
    for (const page of [{ path: '' }, INDEX_PAGE, ...ARTICLES, { path: 'tools/' }, ...TOOLS.map((t) => t.page), ...SITE_PAGES]) {
      expect(existsSync(resolve(__dirname, '..', 'public', ogImageFile(page))), ogImageFile(page)).toBe(true);
    }
  });

  it('pages point og:image at their own image with a large card', () => {
    const files = renderGuideFiles({});
    const html = files['guide/oudou/index.html'];
    expect(html).toContain('https://shig-dtm.github.io/og/guide-oudou.png');
    expect(html).toContain('summary_large_image');
  });

  it('"try it in the tool" links use progression/mood ids the app understands', () => {
    const files = renderGuideFiles({});
    let count = 0;
    for (const [name, html] of Object.entries(files)) {
      for (const [, query] of html.matchAll(/href="\/\?((?:progression|mood)=[^"]*)"/g)) {
        count++;
        expect(parseDeepLink('?' + query.replace(/&amp;/g, '&')), `${name}: ${query}`).not.toBeNull();
      }
    }
    expect(count).toBe(7);
  });

  it('links to tools point at existing tool pages, and every article links to a tool', () => {
    const toolPaths = new Set(TOOLS.map((t) => `/${t.page.path}`));
    for (const [name, html] of Object.entries(files)) {
      if (!name.endsWith('.html')) continue;
      for (const [, href] of html.matchAll(/href="(\/tools\/[^"]*)"/g)) {
        const path = href.split(/[?#]/)[0];
        if (path === '/tools/') continue;
        expect(toolPaths.has(path), `${name} → ${href}`).toBe(true);
        // クエリの区切りは &amp; で書く（生の & は HTML として不正）
        expect(href, `${name} → ${href}`).not.toMatch(/&(?!amp;)/);
      }
    }
    for (const a of ARTICLES) {
      const body = files[`${a.path}index.html`].split('<article>')[1].split('</article>')[0];
      const linked = [...body.matchAll(/href="(\/tools\/[^"?#]+\/)/g)].map((m) => m[1]);
      expect(linked.filter((p) => toolPaths.has(p)).length, a.path).toBeGreaterThan(0);
    }
  });

  it('key finder links from articles open on the key the article describes', () => {
    const expected: Record<string, { chords: string; key: string }> = {
      'guide/degree/': { chords: 'C F G C', key: 'C メジャー' },
      'guide/chord-progression-basics/': { chords: 'CM7 Am7 Dm7 G7', key: 'C メジャー' },
      'guide/secondary-dominant/': { chords: 'C D7 G7 C', key: 'C メジャー' },
      'guide/borrowed-chords/': { chords: 'C F Fm C', key: 'C メジャー' },
    };
    for (const [path, { chords, key }] of Object.entries(expected)) {
      const html = files[`${path}index.html`];
      const m = html.match(/href="\/tools\/key-finder\/\?chords=([^"]*)"/);
      expect(m, path).not.toBeNull();
      const decoded = decodeURIComponent(m![1]);
      expect(decoded).toBe(chords);
      expect(keyName(findKey(decoded).ranking[0].key)).toBe(key);
    }
    const sd = findKey('C D7 G7 C').ranking[0].analyses[1];
    expect(sd.role).toBe('セカンダリードミナント（V行き）');
    const bo = findKey('C F Fm C').ranking[0].analyses[2];
    expect(bo.role).toBe('借用和音（サブドミナントマイナー）');
  });
});
