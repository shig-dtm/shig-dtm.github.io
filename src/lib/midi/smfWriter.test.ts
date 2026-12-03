import { describe, expect, it } from 'vitest';
import type { MidiNoteEvent, ProjectSection } from '@/types';
import { DEFAULT_TIME_SIGNATURE } from '@/types';
import { buildStandardMidiFile } from './smfWriter';
import { buildStandardMidiFileFromSections } from './smfSectionsWriter';

function bytesToAscii(bytes: Uint8Array, start: number, length: number): string {
  return Array.from(bytes.slice(start, start + length))
    .map((b) => String.fromCharCode(b))
    .join('');
}

/** バイト列中に部分列needleが出現するか（Markerメタイベント 0xFF 0x06 の検出に使う）。 */
function containsSubsequence(haystack: Uint8Array, needle: number[]): boolean {
  outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) continue outer;
    }
    return true;
  }
  return false;
}

const SAMPLE_NOTE: MidiNoteEvent = { track: 'melody', pitch: 60, startTick: 0, durationTicks: 480, velocity: 90 };

describe('buildStandardMidiFile', () => {
  it('MThd・MTrkチャンクを正しく含むSMFバイト列を生成する', () => {
    const bytes = buildStandardMidiFile({
      accompanimentNotes: [SAMPLE_NOTE],
      melodyNotes: [SAMPLE_NOTE],
      bpm: 120,
      timeSignature: DEFAULT_TIME_SIGNATURE,
    });
    expect(bytesToAscii(bytes, 0, 4)).toBe('MThd');
    expect(containsSubsequence(bytes, Array.from(new TextEncoder().encode('MTrk')))).toBe(true);
  });
});

function makeSection(id: string, label: string, role: ProjectSection['role']): ProjectSection {
  return {
    id,
    role,
    label,
    measureCount: 4,
    chordEvents: [],
    lockedMeasures: [],
    tracks: { melody: [SAMPLE_NOTE] },
  };
}

describe('buildStandardMidiFileFromSections', () => {
  it('MThd・MTrkチャンクを含むSMFバイト列を生成する', () => {
    const sections = [makeSection('s1', 'Intro', 'Intro'), makeSection('s2', 'サビ', 'Chorus')];
    const bytes = buildStandardMidiFileFromSections(sections, 120, DEFAULT_TIME_SIGNATURE);
    expect(bytesToAscii(bytes, 0, 4)).toBe('MThd');
    expect(containsSubsequence(bytes, Array.from(new TextEncoder().encode('MTrk')))).toBe(true);
  });

  it('各セクションの開始位置にMarkerメタイベント(0xFF 0x06)を含む', () => {
    const sections = [makeSection('s1', 'Intro', 'Intro'), makeSection('s2', 'サビ', 'Chorus')];
    const bytes = buildStandardMidiFileFromSections(sections, 120, DEFAULT_TIME_SIGNATURE);

    // Markerメタイベントのプレフィックスは FF 06。セクション数(2つ)以上出現するはず
    // （コンダクタートラックに各セクション開始位置分のMarkerが書き込まれるため）。
    let count = 0;
    for (let i = 0; i < bytes.length - 1; i++) {
      if (bytes[i] === 0xff && bytes[i + 1] === 0x06) count += 1;
    }
    expect(count).toBeGreaterThanOrEqual(sections.length);

    // マーカーのテキスト本体（セクションラベル）がバイト列中に実際に含まれていることも確認する。
    expect(containsSubsequence(bytes, Array.from(new TextEncoder().encode('Intro')))).toBe(true);
    expect(containsSubsequence(bytes, Array.from(new TextEncoder().encode('サビ')))).toBe(true);
  });

  it('1セクションのみでも、ベース・カウンターメロディ・ドラムを含む全トラックを書き出す（Markerは書かない）', () => {
    const note = (track: MidiNoteEvent['track'], pitch: number): MidiNoteEvent => ({
      track,
      pitch,
      startTick: 0,
      durationTicks: 480,
      velocity: 90,
    });
    const section: ProjectSection = {
      ...makeSection('s1', 'Aメロ', 'A'),
      tracks: {
        accompaniment: [note('accompaniment', 60)],
        melody: [note('melody', 72)],
        bass: [note('bass', 36)],
        'counter-melody': [note('counter-melody', 55)],
        drums: [note('drums', 36)],
      },
    };
    const bytes = buildStandardMidiFileFromSections([section], 120, DEFAULT_TIME_SIGNATURE);

    // ヘッダーのトラック数 = コンダクター1 + ノートトラック5。
    const trackCount = (bytes[10] << 8) | bytes[11];
    expect(trackCount).toBe(6);
    // ベース(ch2)・カウンターメロディ(ch3)・ドラム(ch9)のNote Onが含まれる。
    expect(containsSubsequence(bytes, [0x92, 36, 90])).toBe(true);
    expect(containsSubsequence(bytes, [0x93, 55, 90])).toBe(true);
    expect(containsSubsequence(bytes, [0x99, 36, 90])).toBe(true);
    // 1セクションのみのためMarkerメタイベント(FF 06)は含まれない。
    expect(containsSubsequence(bytes, [0xff, 0x06])).toBe(false);
  });
});
