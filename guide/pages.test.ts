import { describe, expect, it } from 'vitest';
import { renderGuideFiles } from './plugin';
import { ARTICLES } from './content';

describe('guide pages', () => {
  const files = renderGuideFiles({});

  it('emits an index page for every article plus sitemap and robots', () => {
    for (const a of ARTICLES) expect(files[`${a.path}index.html`]).toBeDefined();
    expect(files['guide/index.html']).toBeDefined();
    expect(files['sitemap.xml']).toContain('/guide/kawaii-future-bass/');
    expect(files['robots.txt']).toContain('Sitemap:');
  });

  it('has unique paths and a category on every article', () => {
    expect(new Set(ARTICLES.map((a) => a.path)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) expect(a.category).toBeDefined();
  });

  it('only links to guide pages that exist', () => {
    for (const [name, html] of Object.entries(files)) {
      if (!name.endsWith('.html')) continue;
      for (const [, target] of html.matchAll(/href="\/(guide\/[^"#?]*)"/g)) {
        expect(files[`${target}index.html`], `${name} → /${target}`).toBeDefined();
      }
    }
  });
});
