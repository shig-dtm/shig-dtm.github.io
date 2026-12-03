import { describe, expect, it } from 'vitest';
import { ARTICLES } from './content';
import { GUIDE_PATHS, MOOD_GUIDE_LINKS } from '../src/data/guideLinks';

// アプリ（src）から張っている記事リンクが、実際に生成される記事を指しているかを確認する。
describe('app → guide article links', () => {
  const articlePaths = new Set(ARTICLES.map((a) => a.path));

  it('every known guide path is a real article', () => {
    for (const p of GUIDE_PATHS) expect(articlePaths.has(p), p).toBe(true);
  });

  it('every mood link points to a real article', () => {
    for (const { path } of Object.values(MOOD_GUIDE_LINKS)) expect(articlePaths.has(path), path).toBe(true);
  });
});
