import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildChordDefinition } from './chordUtils';
import { mutateProgression } from './progressionMutator';

function sampleProgression() {
  // I - IV - vi - V in C major
  return [
    buildChordDefinition(0, 0, 'maj7'),
    buildChordDefinition(1, 5, 'maj7'),
    buildChordDefinition(2, 9, 'min7'),
    buildChordDefinition(3, 7, 'dom7'),
  ];
}

describe('mutateProgression', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('冒険度0%では進行を一切変更しない', () => {
    const progression = sampleProgression();
    const result = mutateProgression(progression, { keyPitchClass: 0, adventureLevel: 0 });
    expect(result).toEqual(progression);
  });

  it('冒険度100%では高確率で何らかの変異が加わる（決定的なMath.randomで検証）', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01); // 常にどの変異もトリガーする最小値
    const progression = sampleProgression();
    const result = mutateProgression(progression, { keyPitchClass: 0, adventureLevel: 100 });
    const changed = result.some((chord, i) => chord.chordName !== progression[i].chordName);
    expect(changed).toBe(true);
  });

  it('ロックした小節は冒険度100%でも一切変更されない', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    const progression = sampleProgression();
    const lockedMeasureIndices = new Set([0, 2]);
    const result = mutateProgression(progression, { keyPitchClass: 0, adventureLevel: 100, lockedMeasureIndices });
    expect(result[0].chordName).toBe(progression[0].chordName);
    expect(result[2].chordName).toBe(progression[2].chordName);
  });

  it('変異結果も常に有効なChordDefinition（0-127音域・正当なピッチクラス）を返す', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.01);
    const progression = sampleProgression();
    const result = mutateProgression(progression, { keyPitchClass: 0, adventureLevel: 100 });
    for (const chord of result) {
      expect(chord.rootPitchClass).toBeGreaterThanOrEqual(0);
      expect(chord.rootPitchClass).toBeLessThanOrEqual(11);
      for (const midi of chord.chordToneMidis) {
        expect(midi).toBeGreaterThanOrEqual(0);
        expect(midi).toBeLessThanOrEqual(127);
      }
    }
  });
});
