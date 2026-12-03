import { describe, expect, it } from 'vitest';
import { renderGuideFiles } from './plugin';
import { ARTICLES } from './content';
import { SITE_PAGES } from './site-pages';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { INDEX_PAGE } from './content';
import { ogImageFile } from './render';
import { parseDeepLink } from '../src/lib/deepLink';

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

  it('only links to guide pages that exist', () => {
    for (const [name, html] of Object.entries(files)) {
      if (!name.endsWith('.html')) continue;
      for (const [, target] of html.matchAll(/href="\/((?:guide|about|privacy|terms)\/[^"#?]*)"/g)) {
        expect(files[`${target}index.html`], `${name} → /${target}`).toBeDefined();
      }
    }
  });

  it('every page has a generated OGP image (run `npm run og` after adding a page)', () => {
    for (const page of [{ path: '' }, INDEX_PAGE, ...ARTICLES, ...SITE_PAGES]) {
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
});
