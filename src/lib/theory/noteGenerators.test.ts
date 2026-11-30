import { describe, expect, it } from 'vitest';
import type { MidiNoteEvent } from '@/types';
import { DEFAULT_TIME_SIGNATURE } from '@/types';
import { generateChordProgression } from './chordProgressions';
import { generateDrumPattern, type DrumPatternId } from './drumGenerator';
import { generateBassLine } from './bassLineGenerator';
import { generateCounterMelody } from './counterMelodyGenerator';
import { progressionToChordEvents, ticksPerMeasureOf } from './chordEvents';

function expectValidNotes(notes: MidiNoteEvent[]) {
  expect(notes.length).toBeGreaterThan(0);
  for (const note of notes) {
    expect(note.pitch).toBeGreaterThanOrEqual(0);
    expect(note.pitch).toBeLessThanOrEqual(127);
    expect(Number.isInteger(note.pitch)).toBe(true);
    expect(note.durationTicks).toBeGreaterThan(0);
    expect(note.startTick).toBeGreaterThanOrEqual(0);
    expect(note.velocity).toBeGreaterThanOrEqual(1);
    expect(note.velocity).toBeLessThanOrEqual(127);
  }
}

describe('generateDrumPattern', () => {
  const patternIds: DrumPatternId[] = ['8beat', 'four-on-floor', 'half-time'];

  for (const patternId of patternIds) {
    it(`${patternId}: フィルインあり/なしとも0-127音域・正のdurationのノートを返す`, () => {
      expectValidNotes(generateDrumPattern(patternId, 4, DEFAULT_TIME_SIGNATURE, false));
      expectValidNotes(generateDrumPattern(patternId, 4, DEFAULT_TIME_SIGNATURE, true));
    });
  }
});

describe('generateBassLine', () => {
  it('コードイベント列から0-127音域・正のdurationのベースラインを生成する', () => {
    const progression = generateChordProgression('lofi_chill', 4);
    const events = progressionToChordEvents(progression, ticksPerMeasureOf(DEFAULT_TIME_SIGNATURE), 'standard');
    expectValidNotes(generateBassLine(events, DEFAULT_TIME_SIGNATURE, 90));
  });
});

describe('generateCounterMelody', () => {
  it('メロディの休符を埋める対旋律が0-127音域・正のdurationで生成される', () => {
    const progression = generateChordProgression('emotional_ballad', 4);
    const events = progressionToChordEvents(progression, ticksPerMeasureOf(DEFAULT_TIME_SIGNATURE), 'standard');
    // 1拍目と、3小節分の間を空けた最後の1拍だけにメロディがある入力
    // （間の大きな休符区間を対旋律が埋めるはず）。
    const melodyNotes: MidiNoteEvent[] = [
      { track: 'melody', pitch: 72, startTick: 0, durationTicks: 480, velocity: 90 },
      { track: 'melody', pitch: 74, startTick: 1920 * 3, durationTicks: 480, velocity: 90 },
    ];
    const counterMelody = generateCounterMelody(melodyNotes, events);
    expectValidNotes(counterMelody);
  });

  it('メロディが空の場合は空配列を返す（クラッシュしない）', () => {
    const progression = generateChordProgression('emotional_ballad', 4);
    const events = progressionToChordEvents(progression, ticksPerMeasureOf(DEFAULT_TIME_SIGNATURE), 'standard');
    expect(generateCounterMelody([], events)).toEqual([]);
  });
});
