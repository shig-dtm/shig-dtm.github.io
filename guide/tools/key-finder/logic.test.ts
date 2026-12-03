import { describe, expect, it } from 'vitest';
import {
  chordDisplayName,
  chordNameInKey,
  diatonicChords,
  findKey,
  japaneseKeyName,
  keyName,
  keySignature,
  keySignatureText,
  makeKey,
  parseChord,
  parseProgression,
  rankKeys,
  relativeKey,
  scoreKey,
  spellInKey,
  splitChordText,
  type KeyResult,
} from './logic';

function top(text: string): KeyResult {
  const { ranking } = findKey(text);
  return ranking[0];
}

function name(text: string): string {
  const c = parseChord(text);
  if (!c) throw new Error(`parse failed: ${text}`);
  return chordDisplayName(c);
}

describe('splitChordText', () => {
  it('splits on spaces, hyphens, bars, arrows and commas', () => {
    expect(splitChordText('C - G - Am - F')).toEqual(['C', 'G', 'Am', 'F']);
    expect(splitChordText('C|G|Am|F')).toEqual(['C', 'G', 'Am', 'F']);
    expect(splitChordText('C→G→Am→F')).toEqual(['C', 'G', 'Am', 'F']);
    expect(splitChordText('C, G、Am\nF')).toEqual(['C', 'G', 'Am', 'F']);
    expect(splitChordText('| C | % | G |')).toEqual(['C', 'G']);
  });

  it('keeps the hyphen of m7-5 and 7(-9) as a flat', () => {
    expect(splitChordText('Bm7-5 E7 Am')).toEqual(['Bm7b5', 'E7', 'Am']);
    expect(splitChordText('Bm7(-5)-E7(-9)-Am')).toEqual(['Bm7(b5)', 'E7(b9)', 'Am']);
  });

  it('accepts full-width input', () => {
    expect(splitChordText('Ｃ　Ａｍ　Ｆ＃ｍ７')).toEqual(['C', 'Am', 'F#m7']);
  });
});

describe('parseChord', () => {
  it('reads roots with sharps and flats in ASCII and Unicode', () => {
    expect(parseChord('F#')?.root).toBe(6);
    expect(parseChord('F♯')?.root).toBe(6);
    expect(parseChord('Bb')?.root).toBe(10);
    expect(parseChord('B♭m')?.root).toBe(10);
    expect(parseChord('Cb')?.root).toBe(11);
    expect(parseChord('bbm7')?.root).toBe(10);
  });

  it('normalizes common quality spellings', () => {
    expect(name('Fmaj7')).toBe('FM7');
    expect(name('F△7')).toBe('FM7');
    expect(name('FM7')).toBe('FM7');
    expect(name('CM')).toBe('C');
    expect(name('Em7')).toBe('Em7');
    expect(name('Emin7')).toBe('Em7');
    expect(name('Bm7(♭5)')).toBe('Bm7(♭5)');
    expect(name('Bm7b5')).toBe('Bm7(♭5)');
    expect(name('Bø')).toBe('Bm7(♭5)');
    expect(name('Bø7')).toBe('Bm7(♭5)');
    expect(name('Cdim')).toBe('Cdim');
    expect(name('Cdim7')).toBe('Cdim7');
    expect(name('Co7')).toBe('Cdim7');
    expect(name('Caug')).toBe('Caug');
    expect(name('C+')).toBe('Caug');
    expect(name('Csus4')).toBe('Csus4');
    expect(name('Csus')).toBe('Csus4');
    expect(name('G7sus4')).toBe('G7sus4');
    expect(name('Cadd9')).toBe('Cadd9');
    expect(name('C6')).toBe('C6');
    expect(name('Am6')).toBe('Am6');
    expect(name('C69')).toBe('C6(9)');
    expect(name('C6/9')).toBe('C6(9)');
    expect(name('G9')).toBe('G7(9)');
    expect(name('Am9')).toBe('Am7(9)');
    expect(name('CM9')).toBe('CM7(9)');
    expect(name('CmM7')).toBe('CmM7');
    expect(name('G7(b9)')).toBe('G7(♭9)');
    expect(name('G7(9,13)')).toBe('G7(9,13)');
    expect(name('C5')).toBe('C5');
  });

  it('computes the chord tones used for scoring', () => {
    expect(parseChord('C')?.tones).toEqual([0, 4, 7]);
    expect(parseChord('Am7')?.tones).toEqual([0, 3, 7, 10]);
    expect(parseChord('Bm7-5')?.tones).toEqual([0, 3, 6, 10]);
    expect(parseProgression('Bm7-5').chords[0].tones).toEqual([0, 3, 6, 10]);
    expect(parseChord('G7')?.tones).toEqual([0, 4, 7, 10]);
    expect(parseChord('FM7')?.tones).toEqual([0, 4, 7, 11]);
    expect(parseChord('Cdim7')?.tones).toEqual([0, 3, 6, 9]);
    // テンションは判定に使わない
    expect(parseChord('G7(b9)')?.tones).toEqual([0, 4, 7, 10]);
    expect(parseChord('Gsus4')?.tones).toEqual([0, 5, 7]);
  });

  it('keeps the bass of slash chords for display but scores the root', () => {
    const c = parseChord('G/B');
    expect(c?.root).toBe(7);
    expect(c?.bass).toBe(11);
    expect(name('C/E')).toBe('C/E');
    expect(name('Am7/G')).toBe('Am7/G');
    expect(name('D/F#')).toBe('D/F♯');
  });

  it('rejects text that is not a chord', () => {
    expect(parseChord('H7')).toBeNull();
    expect(parseChord('Cxyz')).toBeNull();
    expect(parseChord('C/X')).toBeNull();
    expect(parseChord('こんにちは')).toBeNull();
    expect(parseProgression('C ほげ G').errors).toEqual(['ほげ']);
  });
});

describe('keys and spelling', () => {
  it('names keys in English and Japanese', () => {
    expect(keyName(makeKey(3, 'major'))).toBe('E♭ メジャー');
    expect(keyName(makeKey(9, 'minor'))).toBe('A マイナー');
    expect(japaneseKeyName(makeKey(3, 'major'))).toBe('変ホ長調');
    expect(japaneseKeyName(makeKey(1, 'minor'))).toBe('嬰ハ短調');
    expect(japaneseKeyName(makeKey(0, 'major'))).toBe('ハ長調');
  });

  it('computes key signatures and relative keys', () => {
    expect(keySignature(makeKey(0, 'major'))).toBe(0);
    expect(keySignature(makeKey(3, 'major'))).toBe(-3);
    expect(keySignature(makeKey(6, 'major'))).toBe(6);
    expect(keySignature(makeKey(1, 'major'))).toBe(-5);
    expect(keySignature(makeKey(4, 'minor'))).toBe(1);
    expect(keySignature(makeKey(5, 'minor'))).toBe(-4);
    expect(keySignatureText(makeKey(10, 'major'))).toBe('♭2つ');
    expect(keySignatureText(makeKey(9, 'minor'))).toBe('♯・♭なし');
    expect(keyName(relativeKey(makeKey(0, 'major')))).toBe('A マイナー');
    expect(keyName(relativeKey(makeKey(6, 'minor')))).toBe('A メジャー');
  });

  it('lists diatonic chords with the spelling of the key', () => {
    const eb = diatonicChords(makeKey(3, 'major'));
    expect(eb.map((d) => d.seventhName)).toEqual(['E♭M7', 'Fm7', 'Gm7', 'A♭M7', 'B♭7', 'Cm7', 'Dm7(♭5)']);
    expect(eb.map((d) => d.seventhDegree)).toEqual(['IM7', 'IIm7', 'IIIm7', 'IVM7', 'V7', 'VIm7', 'VIIm7(♭5)']);
    const c = diatonicChords(makeKey(0, 'major'));
    expect(c.map((d) => d.triadName)).toEqual(['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']);
    const fsharp = diatonicChords(makeKey(6, 'major'));
    expect(fsharp.map((d) => d.triadName)).toEqual(['F♯', 'G♯m', 'A♯m', 'B', 'C♯', 'D♯m', 'E♯dim']);
    const am = diatonicChords(makeKey(9, 'minor'));
    expect(am.map((d) => d.seventhDegree)).toEqual(['Im7', 'IIm7(♭5)', '♭IIIM7', 'IVm7', 'Vm7', '♭VIM7', '♭VII7']);
    expect(am.map((d) => d.seventhName)).toEqual(['Am7', 'Bm7(♭5)', 'CM7', 'Dm7', 'Em7', 'FM7', 'G7']);
    const fm = diatonicChords(makeKey(5, 'minor'));
    expect(fm.map((d) => d.triadName)).toEqual(['Fm', 'Gdim', 'A♭', 'B♭m', 'Cm', 'D♭', 'E♭']);
  });

  it('respells input chords in the detected key', () => {
    const eb = makeKey(3, 'major');
    expect(chordNameInKey(eb, parseChord('G#M7')!)).toBe('A♭M7');
    expect(chordNameInKey(eb, parseChord('A#7')!)).toBe('B♭7');
    expect(chordNameInKey(makeKey(7, 'major'), parseChord('GbM7/Bb')!)).toBe('F♯M7/A♯');
    expect(chordNameInKey(makeKey(2, 'major'), parseChord('D/Gb')!)).toBe('D/F♯');
    expect(chordNameInKey(makeKey(10, 'major'), parseChord('A#/D')!)).toBe('B♭/D');
    // キー外の度数: D♭ の ♭VI は B♭♭ ではなく A と書く
    expect(spellInKey(makeKey(1, 'major'), 9)).toBe('A');
    // ♯IVm7(♭5) は ♭V ではなく ♯IV として綴る
    expect(chordNameInKey(makeKey(0, 'major'), parseChord('Gbm7b5')!)).toBe('F♯m7(♭5)');
  });
});

describe('rankKeys', () => {
  const cases: [string, string][] = [
    // 定番進行（王道・小室はキーC、丸サは Vm7→I7 が IV へのツーファイブなので IV のキーが1位になる）
    ['FM7 G7 Em7 Am', 'C メジャー'],
    ['Am F G C', 'C メジャー'],
    ['GM7 F♯7 Bm7 Am7 D7', 'G メジャー'],
    ['C - G - Am - F', 'C メジャー'],
    ['Dm7 G7 CM7', 'C メジャー'],
    ['C E7 Am F G7 C', 'C メジャー'],
    ['C/E F G/B C', 'C メジャー'],
    ['G D Em C', 'G メジャー'],
    ['D A Bm G', 'D メジャー'],
    ['F♯m7 B7 EM7 C♯m7', 'E メジャー'],
    ['A E F♯m D', 'A メジャー'],
    // フラット系のキー
    ['E♭M7 Cm7 Fm7 B♭7', 'E♭ メジャー'],
    ['G#M7 A#7 Gm7 Cm', 'E♭ メジャー'],
    ['F B♭ C7 F', 'F メジャー'],
    ['B♭ Gm E♭ F7', 'B♭ メジャー'],
    ['A♭ Fm D♭ E♭7 A♭', 'A♭ メジャー'],
    ['D♭M7 E♭m7 Fm7 G♭M7 A♭7 D♭M7', 'D♭ メジャー'],
    // 短調（V7 があるもの・自然短音階だけのもの）
    ['Am Dm E7 Am', 'A マイナー'],
    ['Dm Gm A7 Dm', 'D マイナー'],
    ['Cm Fm G7 Cm', 'C マイナー'],
    ['Em Am B7 Em', 'E マイナー'],
    ['Am G F E', 'A マイナー'],
    ['Cm A♭ B♭ Cm', 'C マイナー'],
    ['Cm7 Fm7 B♭7 E♭M7 A♭M7 Dm7-5 G7 Cm', 'C マイナー'],
    ['Dm7(b5) G7(b9) Cm', 'C マイナー'],
    ['F♯m Bm C♯7 F♯m', 'F♯ マイナー'],
    ['B♭m G♭ A♭ B♭m', 'B♭ マイナー'],
    // 借用和音・ブルース
    ['C Fm C', 'C メジャー'],
    ['C A♭ B♭ C', 'C メジャー'],
    ['A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7', 'A メジャー'],
    ['C7 F7 C7 G7 F7 C7', 'C メジャー'],
  ];
  for (const [text, expected] of cases) {
    it(`${text} → ${expected}`, () => {
      expect(keyName(top(text).key)).toBe(expected);
    });
  }

  it('lists the relative key close behind for ambiguous loops', () => {
    const { ranking } = findKey('FM7 G7 Em7 Am');
    expect(keyName(ranking[1].key)).toBe('A マイナー');
    expect(ranking[0].fit - ranking[1].fit).toBeLessThan(0.1);
  });

  it('returns all 24 keys sorted by score, and nothing for empty input', () => {
    const { ranking } = findKey('C F G C');
    expect(ranking).toHaveLength(24);
    for (let i = 1; i < ranking.length; i++) expect(ranking[i - 1].score).toBeGreaterThanOrEqual(ranking[i].score);
    expect(rankKeys([])).toEqual([]);
    expect(findKey('   ').ranking).toEqual([]);
  });

  it('keeps fit between 0 and 1', () => {
    for (const r of findKey('C F G C').ranking) {
      expect(r.fit).toBeGreaterThanOrEqual(0);
      expect(r.fit).toBeLessThanOrEqual(1);
    }
    expect(top('C F G7 C').fit).toBe(1);
  });
});

describe('chord labels in the detected key', () => {
  function labels(text: string) {
    return top(text).analyses.map((a) => [a.nameInKey, a.degree, a.category, a.role]);
  }

  it('labels diatonic chords with degree and function', () => {
    expect(labels('FM7 G7 Em7 Am')).toEqual([
      ['FM7', 'IVM7', 'diatonic', 'サブドミナント'],
      ['G7', 'V7', 'diatonic', 'ドミナント'],
      ['Em7', 'IIIm7', 'diatonic', 'トニック（代理）'],
      ['Am', 'VIm', 'diatonic', 'トニック（代理）'],
    ]);
  });

  it('labels secondary dominants with their target', () => {
    const l = labels('C E7 Am F D7 G7 C');
    expect(l[1]).toEqual(['E7', 'III7', 'secondary', 'セカンダリードミナント（VIm行き）']);
    expect(l[4]).toEqual(['D7', 'II7', 'secondary', 'セカンダリードミナント（V行き）']);
    const k = makeKey(0, 'major');
    const roles = (t: string) => scoreKey(k, parseProgression(t).chords).analyses.map((a) => `${a.degree} ${a.role}`);
    expect(roles('C A7 Dm G C')[1]).toBe('VI7 セカンダリードミナント（IIm行き）');
    expect(roles('C B7 Em G C')[1]).toBe('VII7 セカンダリードミナント（IIIm行き）');
    expect(roles('C C7 F G C')[1]).toBe('I7 セカンダリードミナント（IV行き）');
  });

  it('gives a resolving secondary dominant slightly more points', () => {
    const k = makeKey(0, 'major');
    const resolved = scoreKey(k, parseProgression('C E7 Am G').chords).analyses[1].points;
    const unresolved = scoreKey(k, parseProgression('C E7 F G').chords).analyses[1].points;
    expect(resolved).toBeGreaterThan(unresolved);
  });

  it('labels borrowed chords from the parallel minor', () => {
    expect(labels('C Fm C')[1]).toEqual(['Fm', 'IVm', 'borrowed', '借用和音（サブドミナントマイナー）']);
    const l = labels('C A♭ B♭ C');
    expect(l[1]).toEqual(['A♭', '♭VI', 'borrowed', '借用和音（同主短調から）']);
    expect(l[2]).toEqual(['B♭', '♭VII', 'borrowed', '借用和音（同主短調から）']);
    const k = makeKey(0, 'major');
    const a = scoreKey(k, parseProgression('C Dm7-5 G7 C E♭ C').chords).analyses;
    expect(a[1].degree).toBe('IIm7(♭5)');
    expect(a[1].category).toBe('borrowed');
    expect(a[4].degree).toBe('♭III');
    expect(a[4].category).toBe('borrowed');
  });

  it('labels the harmonic-minor dominant in minor keys', () => {
    const l = labels('Am Dm E7 Am');
    expect(l[2]).toEqual(['E7', 'V7', 'harmonic', 'ドミナント（和声的短音階）']);
    expect(l[0]).toEqual(['Am', 'Im', 'diatonic', 'トニック']);
  });

  it('labels the 丸サ progression in G with one secondary dominant, and in D with borrowed Vm7', () => {
    expect(labels('GM7 F♯7 Bm7 Am7 D7').map((x) => x[1])).toEqual(['IM7', 'VII7', 'IIIm7', 'IIm7', 'V7']);
    const d = scoreKey(makeKey(2, 'major'), parseProgression('GM7 F♯7 Bm7 Am7 D7').chords).analyses;
    expect(d.map((a) => a.degree)).toEqual(['IVM7', 'III7', 'VIm7', 'Vm7', 'I7']);
    expect(d[1].role).toBe('セカンダリードミナント（VIm行き）');
    expect(d[3].category).toBe('borrowed');
    expect(d[4].role).toBe('セカンダリードミナント（IV行き）');
  });

  it('labels blues I7 and IV7', () => {
    const l = labels('C7 F7 C7 G7 F7 C7');
    expect(l[0]).toEqual(['C7', 'I7', 'blues', 'トニック（ブルースの I7）']);
    expect(l[1]).toEqual(['F7', 'IV7', 'blues', 'サブドミナント（ブルースの IV7）']);
  });

  it('marks chords far outside the key', () => {
    const k = makeKey(0, 'major');
    const a = scoreKey(k, parseProgression('C F♯ C').chords).analyses[1];
    expect(a.category).toBe('outside');
    expect(a.points).toBeLessThan(0);
    const dim = scoreKey(k, parseProgression('C C#dim7 Dm').chords).analyses[1];
    expect(dim.category).toBe('passing');
  });

  it('records bonuses for tonic and dominant clues', () => {
    const r = top('Am Dm E7 Am');
    expect(r.bonuses.map((b) => b.label)).toEqual([
      '最初のコードがトニック',
      '最後のコードがトニック',
      'トニックで始まりトニックで終わる',
      'ドミナント（V・V7）がある',
      'ドミナント→トニックの解決（1回）',
    ]);
  });
});
