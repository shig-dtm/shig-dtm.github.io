import { describe, expect, it } from 'vitest';
import { buildChordDefinition, classifyNoteForChord, classifyNoteForChordInKey, transposeChordProgression } from './chordUtils';

const C_MAJOR_KEY = { keyPitchClass: 0, isMinor: false };

describe('buildChordDefinition（分数コード対応）', () => {
  it('bassPitchClassを省略した場合は通常のコード名・最低音になる', () => {
    const chord = buildChordDefinition(0, 7, 'maj'); // G
    expect(chord.chordName).toBe('G');
    expect(chord.bassPitchClass).toBeUndefined();
  });

  it('bassPitchClassを指定すると "G/B" のような分数コード名になる', () => {
    const chord = buildChordDefinition(0, 7, 'maj', 11); // G/B
    expect(chord.chordName).toBe('G/B');
    expect(chord.bassPitchClass).toBe(11);
  });

  it('bassPitchClassがrootPitchClassと同じ場合は通常のコードとして扱う（分数表記にならない）', () => {
    const chord = buildChordDefinition(0, 7, 'maj', 7);
    expect(chord.chordName).toBe('G');
    expect(chord.bassPitchClass).toBeUndefined();
  });

  it('最低音(chordToneMidis[0])として、全構成音より低いbassPitchClassのMIDIノートが追加される', () => {
    const withoutBass = buildChordDefinition(0, 7, 'maj'); // G
    const withBass = buildChordDefinition(0, 7, 'maj', 11); // G/B

    // ルートを含む本来の構成音はすべてそのまま残る。
    expect(withBass.chordToneMidis.slice(1)).toEqual(withoutBass.chordToneMidis);

    // 最低音はピッチクラス11(B)になっており、かつ他の構成音より低い。
    const bassMidi = withBass.chordToneMidis[0];
    expect(((bassMidi % 12) + 12) % 12).toBe(11);
    expect(bassMidi).toBeLessThan(Math.min(...withBass.chordToneMidis.slice(1)));
  });

  it('G/BはG・B・Dをすべて含み、Bが最低音になる', () => {
    const chord = buildChordDefinition(0, 7, 'maj', 11); // G/B
    const pitchClasses = new Set(chord.chordToneMidis.map((m) => m % 12));
    expect(pitchClasses).toEqual(new Set([7, 11, 2]));
    const lowest = Math.min(...chord.chordToneMidis);
    expect(lowest % 12).toBe(11);
    expect(chord.chordToneMidis[0]).toBe(lowest);
  });

  it('Cmaj7/EはC・E・G・Bをすべて含み、Eが最低音になる', () => {
    const chord = buildChordDefinition(0, 0, 'maj7', 4); // Cmaj7/E
    expect(chord.chordName).toBe('Cmaj7/E');
    const pitchClasses = new Set(chord.chordToneMidis.map((m) => m % 12));
    expect(pitchClasses).toEqual(new Set([0, 4, 7, 11]));
    const lowest = Math.min(...chord.chordToneMidis);
    expect(lowest % 12).toBe(4);
    expect(chord.chordToneMidis[0]).toBe(lowest);
  });

  it('分数コードのルート音は、メロディの当たり判定でアボイドではなくコードトーンになる', () => {
    const gOverB = buildChordDefinition(0, 7, 'maj', 11); // G/B
    expect(classifyNoteForChord(gOverB, 67)).toBe('chord-tone'); // G4
    expect(classifyNoteForChordInKey(gOverB, 67, C_MAJOR_KEY)).toBe('chord-tone');
  });

  it('F/G（分数コード）も正しく表示・構築できる', () => {
    const chord = buildChordDefinition(0, 5, 'maj', 7); // F/G
    expect(chord.chordName).toBe('F/G');
    expect(chord.bassPitchClass).toBe(7);
  });

  it('Am7/G（7thコードの分数コード）も正しく表示・構築できる', () => {
    const chord = buildChordDefinition(0, 9, 'min7', 7); // Am7/G
    expect(chord.chordName).toBe('Am7/G');
    expect(chord.bassPitchClass).toBe(7);
  });
});

describe('classifyNoteForChordInKey（当たり音判定の2層構造・コードスケール厳密化）', () => {
  it('Cメジャーキー上のCmaj7で、F（4度）はアボイド扱いになる', () => {
    const cmaj7 = buildChordDefinition(0, 0, 'maj7');
    const fPitch = 65; // F4
    expect(classifyNoteForChordInKey(cmaj7, fPitch, C_MAJOR_KEY)).toBe('avoid');
  });

  it('Cメジャーキー上のセカンダリードミナントE7（V7/VIm）で、G#はコードトーン扱いになる（スケール外にならない）', () => {
    const e7 = buildChordDefinition(0, 4, 'dom7'); // E7
    const gSharpPitch = 68; // G#4
    expect(classifyNoteForChordInKey(e7, gSharpPitch, C_MAJOR_KEY)).toBe('chord-tone');
  });

  it('Cメジャーキー上の借用和音Fm7（IVm7）で、Ab/Ebはコードトーン、Dは利用可能テンションになる', () => {
    const fm7 = buildChordDefinition(0, 5, 'min7'); // Fm7
    const abPitch = 68; // Ab4
    const ebPitch = 63; // Eb4
    const dPitch = 62; // D4
    expect(classifyNoteForChordInKey(fm7, abPitch, C_MAJOR_KEY)).toBe('chord-tone');
    expect(classifyNoteForChordInKey(fm7, ebPitch, C_MAJOR_KEY)).toBe('chord-tone');
    expect(classifyNoteForChordInKey(fm7, dPitch, C_MAJOR_KEY)).toBe('tension');
  });

  it('keyContextを省略した場合はclassifyNoteForChordと同じ結果になる（後方互換）', () => {
    const cmaj7 = buildChordDefinition(0, 0, 'maj7');
    expect(classifyNoteForChordInKey(cmaj7, 65)).toBe('avoid');
  });
});

describe('transposeChordProgression', () => {
  it('分数コードを移調しても、ベース音との相対関係（オフセット）が維持される', () => {
    const progression = [buildChordDefinition(0, 7, 'maj', 11)]; // G/B
    const transposed = transposeChordProgression(progression, 2); // +2半音 -> A/C#
    expect(transposed[0].chordName).toBe('A/C#');
    expect(transposed[0].rootPitchClass).toBe(9);
    expect(transposed[0].bassPitchClass).toBe(1);
  });
});
