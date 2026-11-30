import { describe, expect, it } from 'vitest';
import type { MidiNoteEvent } from '@/types';
import { DEFAULT_TIME_SIGNATURE } from '@/types';
import { detectLowRegisterOverlaps, raiseTrackByOctave } from './rangeOverlapChecker';

describe('detectLowRegisterOverlaps', () => {
  it('コード伴奏とベースが同じ低音域で時間的に重なる場合に警告を返す', () => {
    const accompaniment: MidiNoteEvent[] = [{ track: 'accompaniment', pitch: 36, startTick: 0, durationTicks: 480, velocity: 80 }];
    const bass: MidiNoteEvent[] = [{ track: 'bass', pitch: 38, startTick: 0, durationTicks: 480, velocity: 80 }];
    const warnings = detectLowRegisterOverlaps({ accompaniment, bass }, DEFAULT_TIME_SIGNATURE);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0].trackA).toBe('accompaniment');
    expect(warnings[0].trackB).toBe('bass');
  });

  it('高音域では衝突していても警告しない', () => {
    const accompaniment: MidiNoteEvent[] = [{ track: 'accompaniment', pitch: 72, startTick: 0, durationTicks: 480, velocity: 80 }];
    const bass: MidiNoteEvent[] = [{ track: 'bass', pitch: 74, startTick: 0, durationTicks: 480, velocity: 80 }];
    const warnings = detectLowRegisterOverlaps({ accompaniment, bass }, DEFAULT_TIME_SIGNATURE);
    expect(warnings).toHaveLength(0);
  });

  it('raiseTrackByOctaveでコード伴奏を1オクターブ上げると、低域衝突が解消される', () => {
    // しきい値48(C3)は「以下を低音域とみなす」ため、+12した結果が48を超える40から始める。
    const accompaniment: MidiNoteEvent[] = [{ track: 'accompaniment', pitch: 40, startTick: 0, durationTicks: 480, velocity: 80 }];
    const bass: MidiNoteEvent[] = [{ track: 'bass', pitch: 38, startTick: 0, durationTicks: 480, velocity: 80 }];
    expect(detectLowRegisterOverlaps({ accompaniment, bass }, DEFAULT_TIME_SIGNATURE).length).toBeGreaterThan(0);

    const raised = raiseTrackByOctave(accompaniment);
    expect(raised[0].pitch).toBe(52);
    expect(detectLowRegisterOverlaps({ accompaniment: raised, bass }, DEFAULT_TIME_SIGNATURE)).toHaveLength(0);
  });

  it('raiseTrackByOctaveは127を超える場合は据え置く', () => {
    const notes: MidiNoteEvent[] = [{ track: 'accompaniment', pitch: 120, startTick: 0, durationTicks: 480, velocity: 80 }];
    const raised = raiseTrackByOctave(notes);
    expect(raised[0].pitch).toBe(120);
  });
});
