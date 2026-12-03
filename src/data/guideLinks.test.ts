import { describe, expect, it } from 'vitest';
import { GLOSSARY_TERMS } from '@/data';
import { MOOD_TAGS } from '@/types';
import { GUIDE_PATHS, MOOD_GUIDE_LINKS } from './guideLinks';

// 用語辞典の guidePath は GUIDE_PATHS に載っているものだけを使う
// （GUIDE_PATHS 自体が実在する記事かどうかは guide/guideLinks.test.ts で確認する）。
describe('guide links from app data', () => {
  const known = new Set<string>(GUIDE_PATHS);

  it('glossary guidePath values are all known guide paths', () => {
    const linked = GLOSSARY_TERMS.filter((t) => t.guidePath);
    expect(linked.length).toBeGreaterThan(0);
    for (const t of linked) expect(known.has(t.guidePath!), `${t.id} → ${t.guidePath}`).toBe(true);
  });

  it('mood links use existing mood tag ids', () => {
    const moodIds = new Set<string>(MOOD_TAGS.map((m) => m.id));
    for (const id of Object.keys(MOOD_GUIDE_LINKS)) expect(moodIds.has(id), id).toBe(true);
  });
});
