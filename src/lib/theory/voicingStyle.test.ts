import { describe, expect, it } from 'vitest';
import { buildChordDefinition } from './chordUtils';
import { applyVoicingStyle } from './voicingStyle';

function sampleProgression() {
  return [buildChordDefinition(0, 0, 'maj7'), buildChordDefinition(1, 5, 'min7')];
}

describe('applyVoicingStyle', () => {
  it('straightは7th/9th系を基本3和音へ単純化する', () => {
    const result = applyVoicingStyle(sampleProgression(), 'straight');
    expect(result[0].quality).toBe('maj');
    expect(result[1].quality).toBe('min');
  });

  it('urbanは3和音・7thを9th系へ格上げする', () => {
    const result = applyVoicingStyle(sampleProgression(), 'urban');
    expect(result[0].quality).toBe('maj9');
    expect(result[1].quality).toBe('min9');
  });

  it('wideはクオリティを変えず、最低音を下げ・最高音を上げて音域を広げる', () => {
    const original = sampleProgression();
    const result = applyVoicingStyle(original, 'wide');
    expect(result[0].quality).toBe(original[0].quality);
    expect(result[0].chordToneMidis[0]).toBe(original[0].chordToneMidis[0] - 12);
    const lastIdx = result[0].chordToneMidis.length - 1;
    expect(result[0].chordToneMidis[lastIdx]).toBe(original[0].chordToneMidis[lastIdx] + 12);
  });
});
