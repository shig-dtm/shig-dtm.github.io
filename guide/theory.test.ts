import { describe, expect, it } from 'vitest';
import { TWELVE_MAJOR_KEYS, chordName, keyName, relativeMinorName, spellDegree } from './theory';

const byName = (name: string) => TWELVE_MAJOR_KEYS.find((k) => keyName(k) === name)!;

describe('guide theory spelling', () => {
  it('lists the 12 keys with conventional spellings', () => {
    expect(TWELVE_MAJOR_KEYS.map(keyName)).toEqual(['C', 'D♭', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B']);
  });

  it('spells every scale degree with the key signature', () => {
    const scale = (k: string) => [0, 1, 2, 3, 4, 5, 6].map((d) => spellDegree(byName(k), d)).join(' ');
    expect(scale('C')).toBe('C D E F G A B');
    expect(scale('F')).toBe('F G A B♭ C D E');
    expect(scale('D♭')).toBe('D♭ E♭ F G♭ A♭ B♭ C');
    expect(scale('F♯')).toBe('F♯ G♯ A♯ B C♯ D♯ E♯');
    expect(scale('B')).toBe('B C♯ D♯ E F♯ G♯ A♯');
  });

  it('names chords and relative minors', () => {
    expect(chordName(byName('E♭'), { degree: 3, quality: 'maj7' })).toBe('A♭M7');
    expect(chordName(byName('A'), { degree: 2, quality: 'dom7' })).toBe('C♯7');
    expect(relativeMinorName(byName('B♭'))).toBe('Gm');
  });

  it('spells flat (borrowed) degrees without double flats', () => {
    const flatSix = { degree: 5, quality: 'maj' as const, alter: -1 };
    const flatSeven = { degree: 6, quality: 'maj' as const, alter: -1 };
    expect(chordName(byName('C'), flatSix)).toBe('A♭');
    expect(chordName(byName('C'), flatSeven)).toBe('B♭');
    expect(chordName(byName('F'), flatSix)).toBe('D♭');
    expect(chordName(byName('D♭'), flatSix)).toBe('A');
    expect(chordName(byName('D♭'), flatSeven)).toBe('C♭');
    expect(chordName(byName('B'), flatSix)).toBe('G');
    expect(chordName(byName('C'), { degree: 1, quality: 'm7b5' })).toBe('Dm7(♭5)');
  });
});
