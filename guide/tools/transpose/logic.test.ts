import { describe, expect, it } from 'vitest';
import {
  analyzeLine,
  capoSuggestions,
  detectKeyInText,
  detectSymbolStyle,
  estimateKey,
  isFlatMajorKey,
  isOpenKey,
  keyName,
  normalizeShift,
  parseChord,
  parseChordSequence,
  SAMPLE_CHART,
  shiftLabel,
  transposeText,
  type ParsedChord,
} from './logic';

const t = (input: string, shift: number, extra: Partial<Parameters<typeof transposeText>[1]> = {}) =>
  transposeText(input, { shift, ...extra }).text;

describe('parseChord', () => {
  it('reads roots with accidentals', () => {
    expect(parseChord('C')?.root).toBe(0);
    expect(parseChord('C#')?.root).toBe(1);
    expect(parseChord('D♭')?.root).toBe(1);
    expect(parseChord('Bb')?.root).toBe(10);
    expect(parseChord('F♯m')?.root).toBe(6);
    expect(parseChord('Cb')?.root).toBe(11);
  });

  it.each([
    'Cm', 'CM7', 'Cmaj7', 'Cm7', 'C7', 'C6', 'Cm6', 'C9', 'Cadd9', 'Csus2', 'Csus4', 'C7sus4', 'Cdim', 'Cdim7',
    'Caug', 'C+', 'Cm7(♭5)', 'Cm7(b5)', 'Cm7-5', 'C7(9)', 'C7(♭9)', 'C7(#11)', 'CM9', 'CmM7', 'C6/9', 'C69',
    'C7(9,13)', 'C7b9', 'C7#9', 'Cø', 'C°7', 'C13', 'C7alt', 'Cm(add9)', 'C-7',
  ])('accepts quality %s', (s) => {
    const c = parseChord(s);
    expect(c).not.toBeNull();
    expect(c!.root).toBe(0);
    expect(c!.bass).toBeUndefined();
  });

  it('reads slash and on-bass chords', () => {
    expect(parseChord('C/E')?.bass?.pc).toBe(4);
    expect(parseChord('Am7/G')?.bass?.pc).toBe(7);
    expect(parseChord('ConE')?.bass?.pc).toBe(4);
    expect(parseChord('C(onE)')?.bass).toMatchObject({ pc: 4, prefix: '(on', suffix: ')' });
    expect(parseChord('F/G')?.quality).toBe('');
    expect(parseChord('B♭/D')?.bass?.pc).toBe(2);
  });

  it.each(['Add', 'Bad', 'Be', 'Do', 'Go', 'Dim', 'Ebb', 'Cab', 'Am I', 'H', 'c', 'E-mail', ''])(
    'rejects %j',
    (s) => {
      expect(parseChord(s)).toBeNull();
    },
  );
});

describe('parseChordSequence', () => {
  it('splits hyphen-joined chords but keeps m7-5 together', () => {
    const items = parseChordSequence('C-G-Am7-5')!;
    const chords = items.filter((i) => 'chord' in i).map((i) => (i as { text: string }).text);
    expect(chords).toEqual(['C', 'G', 'Am7-5']);
  });
  it('returns null when anything is not a chord', () => {
    expect(parseChordSequence('C-hello')).toBeNull();
  });
});

describe('analyzeLine', () => {
  it('treats a line of chords as a chord line', () => {
    expect(analyzeLine('C G Am F').isChordLine).toBe(true);
    expect(analyzeLine('| C | G | Am | F |').isChordLine).toBe(true);
    expect(analyzeLine('[Verse] C G').isChordLine).toBe(true);
    expect(analyzeLine('Intro: C G N.C. %').isChordLine).toBe(true);
    expect(analyzeLine('C → G → Am').isChordLine).toBe(true);
    expect(analyzeLine('A').isChordLine).toBe(true);
  });
  it('leaves lyrics alone', () => {
    expect(analyzeLine('Am I wrong').isChordLine).toBe(false);
    expect(analyzeLine('A day in the life').isChordLine).toBe(false);
    expect(analyzeLine('ここは歌詞です').isChordLine).toBe(false);
    expect(analyzeLine('Be with me tonight').isChordLine).toBe(false);
    expect(analyzeLine('').isChordLine).toBe(false);
  });
});

describe('transposeText', () => {
  it('transposes a simple chart and keeps separators', () => {
    expect(t('C G Am F', 2)).toBe('D A Bm G');
    expect(t('| C | G | Am | F |', 2)).toBe('| D | A | Bm | G |');
    expect(t('C-G-Am-F', 2)).toBe('D-A-Bm-G');
    expect(t('C → G → Am', -1)).toBe('B → F♯ → G♯m');
    expect(t('C / G / Am', 5)).toBe('F / C / Dm');
  });

  it('keeps qualities and transposes slash basses', () => {
    expect(t('FM7 G7 Em7 Am', 2)).toBe('GM7 A7 F♯m7 Bm');
    expect(t('C/E Am7(♭5) G7(#11)', 3)).toBe('E♭/G Cm7(♭5) B♭7(#11)');
    expect(t('ConE C(onG)', 7)).toBe('GonB G(onD)');
    expect(t('Cm7-5 F7(♭9) B♭m', 2)).toBe('Dm7-5 G7(♭9) Cm');
  });

  it('does not touch lyric lines but transposes ChordPro brackets in them', () => {
    const input = 'C G\nAm I wrong to love you\n[C]あい[G7]うえお';
    expect(t(input, 2)).toBe('D A\nAm I wrong to love you\n[D]あい[A7]うえお');
  });

  it('keeps section labels, N.C. and repeat marks', () => {
    expect(t('[Chorus] C G N.C. % (x2)', 2)).toBe('[Chorus] D A N.C. % (x2)');
    expect(t('(Am) [C]', 2)).toBe('(Bm) [D]');
  });

  it('keeps alignment when there are wide gaps', () => {
    expect(t('C     G     Am', 1)).toBe('D♭    A♭    B♭m');
    expect(t('D♭    A♭    B♭m', -1)).toBe('C     G     Am');
    // 単一の空白はそのまま
    expect(t('C G', 1)).toBe('D♭ A♭');
    expect(t('D♭ A♭', -1)).toBe('C G');
  });

  it('chooses flats for flat keys and sharps for sharp keys automatically', () => {
    // C → E♭ (flat key)
    expect(t('C F G', 3)).toBe('E♭ A♭ B♭');
    // C → E (sharp key)
    expect(t('C F G Am', 4)).toBe('E A B C♯m');
    // Am → Cm (relative of E♭: flat)
    expect(t('Am Dm E7 Am', 3)).toBe('Cm Fm G7 Cm');
    // Am → F♯m (relative of A: sharp)
    expect(t('Am Dm E7 Am', -3)).toBe('F♯m Bm C♯7 F♯m');
  });

  it('honours manual spelling override', () => {
    expect(t('C F G', 3, { spelling: 'sharp' })).toBe('D♯ G♯ A♯');
    expect(t('C F G', 4, { spelling: 'flat' })).toBe('E A B');
    expect(t('C D', 1, { spelling: 'flat' })).toBe('D♭ E♭');
  });

  it('matches the input symbol style by default and can force one', () => {
    expect(t('C F G', 3)).toBe('E♭ A♭ B♭');
    expect(t('Bb F C', 0)).toBe('Bb F C');
    expect(t('Bb F C', 2)).toBe('C G D');
    expect(t('Bb Eb F', 1)).toBe('B E F#');
    expect(t('C F G', 3, { symbols: 'ascii' })).toBe('Eb Ab Bb');
    expect(t('Bb F7(b9)', 0, { symbols: 'unicode' })).toBe('B♭ F7(♭9)');
    expect(t('B♭ F7(♭9)', 0, { symbols: 'ascii' })).toBe('Bb F7(b9)');
  });

  it('uses the given original key instead of the estimate', () => {
    const r = transposeText('C G', { shift: 6, originalKey: { tonic: 0, minor: false } });
    expect(r.targetKey).toEqual({ tonic: 6, minor: false });
    expect(r.text).toBe('F♯ C♯');
  });

  it('returns parts that mark chords', () => {
    const r = transposeText('C  G\nlyrics', { shift: 2 });
    expect(r.parts.filter((p) => p.chord).map((p) => p.text)).toEqual(['D', 'A']);
    expect(r.parts.map((p) => p.text).join('')).toBe(r.text);
    expect(r.chordCount).toBe(2);
  });

  it('returns the input unchanged with shift 0 and preserves blank lines', () => {
    const input = 'C G\n\n  Am  F  \nla la la';
    expect(t(input, 0)).toBe(input);
  });

  it('handles 12 semitones round trip', () => {
    expect(t('C#m7 F#7', 12)).toBe('C#m7 F#7');
  });

  it('transposes the sample chart', () => {
    const r = transposeText(SAMPLE_CHART, { shift: 2 });
    expect(r.detectedKey).toEqual({ tonic: 0, minor: false });
    expect(r.targetKey).toEqual({ tonic: 2, minor: false });
    expect(r.text).toContain('GM7   A7    F♯m7  Bm');
    expect(r.text).toContain('ここは歌詞の行なので、そのまま残ります');
    expect(r.text).toContain('A7(♭9)');
    expect(r.text).toContain('D/F♯');
  });
});

describe('estimateKey', () => {
  const chords = (s: string) => s.split(' ').map((x) => parseChord(x)!) as ParsedChord[];
  it('finds major keys', () => {
    expect(estimateKey(chords('FM7 G7 Em7 Am C'))).toEqual({ tonic: 0, minor: false });
    expect(estimateKey(chords('E♭ A♭ B♭7 E♭'))).toEqual({ tonic: 3, minor: false });
    expect(estimateKey(chords('G D Em C'))).toEqual({ tonic: 7, minor: false });
  });
  it('finds minor keys', () => {
    expect(estimateKey(chords('Am Dm E7 Am'))).toEqual({ tonic: 9, minor: true });
    expect(estimateKey(chords('Em C D Em'))).toEqual({ tonic: 4, minor: true });
  });
  it('returns null without chords', () => {
    expect(estimateKey([])).toBeNull();
  });
});

describe('key names and labels', () => {
  it('names keys with sensible spelling', () => {
    expect(keyName({ tonic: 3, minor: false })).toBe('E♭');
    expect(keyName({ tonic: 1, minor: false })).toBe('D♭');
    expect(keyName({ tonic: 0, minor: true })).toBe('Cm');
    expect(keyName({ tonic: 1, minor: true })).toBe('C♯m');
    expect(keyName({ tonic: 10, minor: true })).toBe('B♭m');
    expect(keyName({ tonic: 6, minor: false })).toBe('F♯');
    expect(keyName({ tonic: 6, minor: false }, true)).toBe('G♭');
  });
  it('knows which keys are flat keys', () => {
    expect([0, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11].filter((k) => isFlatMajorKey(k))).toEqual([1, 3, 5, 8, 10]);
  });
  it('labels shifts', () => {
    expect(shiftLabel(3)).toBe('+3（半音3つ上）');
    expect(shiftLabel(-2)).toBe('−2（半音2つ下）');
    expect(shiftLabel(0)).toBe('±0（移調なし）');
  });
  it('normalizes shifts to −5..+6', () => {
    expect(normalizeShift(9)).toBe(-3);
    expect(normalizeShift(-9)).toBe(3);
    expect(normalizeShift(6)).toBe(6);
    expect(normalizeShift(-6)).toBe(6);
    expect(normalizeShift(12)).toBe(0);
  });
  it('detects symbol style', () => {
    expect(detectSymbolStyle([parseChord('C')!])).toBeNull();
    expect(detectSymbolStyle([parseChord('Bb')!])).toBe('ascii');
    expect(detectSymbolStyle([parseChord('C7(#9)')!])).toBe('ascii');
    expect(detectSymbolStyle([parseChord('B♭')!, parseChord('C7(#9)')!])).toBe('unicode');
  });
});

describe('capoSuggestions', () => {
  it('suggests open shapes for E♭', () => {
    const s = capoSuggestions({ tonic: 3, minor: false });
    expect(s.map((x) => [x.capo, x.shapeName])).toEqual([
      [1, 'D'],
      [3, 'C'],
      [6, 'A'],
    ]);
  });
  it('suggests open shapes for B♭', () => {
    expect(capoSuggestions({ tonic: 10, minor: false }).map((x) => [x.capo, x.shapeName])).toEqual([
      [1, 'A'],
      [3, 'G'],
      [6, 'E'],
    ]);
  });
  it('uses minor shapes for minor keys', () => {
    expect(capoSuggestions({ tonic: 0, minor: true }).map((x) => [x.capo, x.shapeName])).toEqual([[3, 'Am']]);
    expect(capoSuggestions({ tonic: 6, minor: true }).map((x) => [x.capo, x.shapeName])).toEqual([
      [2, 'Em'],
      [4, 'Dm'],
    ]);
  });
  it('knows open keys', () => {
    expect(isOpenKey({ tonic: 7, minor: false })).toBe(true);
    expect(isOpenKey({ tonic: 3, minor: false })).toBe(false);
    expect(isOpenKey({ tonic: 4, minor: true })).toBe(true);
  });
});

describe('detectKeyInText', () => {
  it('estimates from chord lines and ChordPro brackets only', () => {
    expect(detectKeyInText('Am I the one\nAm Dm E7 Am')).toEqual({ tonic: 9, minor: true });
    expect(detectKeyInText('[G]ことば[D]の[Em]かけら[C]')).toEqual({ tonic: 7, minor: false });
    expect(detectKeyInText('歌詞だけ')).toBeNull();
  });
});
