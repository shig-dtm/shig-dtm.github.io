import { describe, expect, it } from 'vitest';
import type { ChordDefinition, ChordProgression } from '@/types';
import { MOOD_TAGS, FAMOUS_PROGRESSIONS } from '@/types';
import { generateChordProgression } from './chordProgressions';
import { generateFamousProgression } from './famousProgressions';

/** ChordDefinitionとして構造的・音域的に妥当かを検証する（0-127音域・空でない構成音等）。 */
function expectValidChordDefinition(chord: ChordDefinition, measureIndex: number) {
  expect(chord.measureIndex).toBe(measureIndex);
  expect(chord.rootPitchClass).toBeGreaterThanOrEqual(0);
  expect(chord.rootPitchClass).toBeLessThanOrEqual(11);
  expect(Number.isInteger(chord.rootPitchClass)).toBe(true);
  expect(typeof chord.chordName).toBe('string');
  expect(chord.chordName.length).toBeGreaterThan(0);
  expect(chord.chordToneMidis.length).toBeGreaterThan(0);
  for (const midi of [...chord.chordToneMidis, ...chord.tensionMidis, ...chord.avoidMidis]) {
    expect(midi).toBeGreaterThanOrEqual(0);
    expect(midi).toBeLessThanOrEqual(127);
  }
  expect(chord.scalePitchClasses.length).toBeGreaterThan(0);
  for (const pc of chord.scalePitchClasses) {
    expect(pc).toBeGreaterThanOrEqual(0);
    expect(pc).toBeLessThanOrEqual(11);
  }
}

function expectValidProgression(progression: ChordProgression, expectedLength: number) {
  expect(progression).toHaveLength(expectedLength);
  progression.forEach((chord, i) => expectValidChordDefinition(chord, i));
}

describe('generateChordProgression (雰囲気タグ)', () => {
  for (const tag of MOOD_TAGS) {
    it(`${tag.id}: 4小節・8小節とも有効なChordDefinitionを返す`, () => {
      expectValidProgression(generateChordProgression(tag.id, 4), 4);
      expectValidProgression(generateChordProgression(tag.id, 8), 8);
    });
  }

  it('同じ雰囲気でも生成のたびに多様なバリエーション・キーになりうる', () => {
    const results = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const progression = generateChordProgression('lofi_chill', 4);
      results.add(progression.map((c) => c.chordName).join('-'));
    }
    // 30回中、全く同じ進行しか出ない（=固定1パターンに戻ってしまっている）ことがないことを確認する。
    expect(results.size).toBeGreaterThan(1);
  });

  it('options指定時はバリエーション・キーが固定される（決定的）', () => {
    const a = generateChordProgression('lofi_chill', 4, { variantIndex: 0, keyPitchClass: 3 });
    const b = generateChordProgression('lofi_chill', 4, { variantIndex: 0, keyPitchClass: 3 });
    expect(a.map((c) => c.chordName)).toEqual(b.map((c) => c.chordName));
  });
});

describe('generateFamousProgression (有名コード進行)', () => {
  for (const info of FAMOUS_PROGRESSIONS) {
    it(`${info.id}: 12キー全てで有効なChordDefinitionを返す`, () => {
      for (let key = 0; key < 12; key++) {
        const progression = generateFamousProgression(info.id, key, 4);
        expectValidProgression(progression, 4);
      }
    });
  }
});
