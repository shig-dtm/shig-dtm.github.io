import { describe, expect, it } from 'vitest';
import { parseDeepLink } from './deepLink';

describe('parseDeepLink', () => {
  it('reads a famous progression', () => {
    expect(parseDeepLink('?progression=marusa&utm_source=guide')).toEqual({ kind: 'famous', id: 'marusa', label: '丸サ進行' });
  });

  it('reads a mood tag', () => {
    expect(parseDeepLink('?mood=lofi_chill')).toMatchObject({ kind: 'mood', id: 'lofi_chill' });
  });

  it('ignores unknown or missing values', () => {
    expect(parseDeepLink('?progression=unknown')).toBeNull();
    expect(parseDeepLink('?mood=')).toBeNull();
    expect(parseDeepLink('')).toBeNull();
  });
});
