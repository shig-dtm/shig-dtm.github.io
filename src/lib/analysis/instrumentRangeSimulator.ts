// ============================================================================
// instrumentRangeSimulator.ts
// 「バランス診断」機能: 吹奏楽楽器・声域シミュレーター。
// メロディ等のノート配列を、特定の楽器/声域プロファイルの実用音域と比較し、
// 音域外（高すぎる/低すぎる）や大きな跳躍進行を検出する。
// ============================================================================

import type { MidiNoteEvent } from '../../types';

export type InstrumentProfileId = 'male-vocal' | 'female-vocal' | 'flute' | 'trumpet' | 'alto-sax';

export interface InstrumentProfile {
  id: InstrumentProfileId;
  label: string;
  minMidi: number; // 実用的な下限音域
  maxMidi: number; // 実用的な上限音域
}

/**
 * 吹奏楽楽器・声域の実用音域プロファイル。
 * 実在の楽器/声域の一般的な実用音域を参考にしたおおよその値。
 */
export const INSTRUMENT_PROFILES: InstrumentProfile[] = [
  { id: 'male-vocal', label: '男声', minMidi: 48, maxMidi: 72 }, // 約C3〜C5
  { id: 'female-vocal', label: '女声', minMidi: 57, maxMidi: 81 }, // 約A3〜A5
  { id: 'flute', label: 'フルート', minMidi: 60, maxMidi: 96 }, // 約C4〜C7
  { id: 'trumpet', label: 'トランペット', minMidi: 54, maxMidi: 86 }, // 約F#3〜D6
  { id: 'alto-sax', label: 'アルトサックス', minMidi: 51, maxMidi: 81 }, // 約D#3〜A5
];

export interface RangeIssue {
  noteIndex: number; // notes配列内でのindex
  type: 'too-high' | 'too-low' | 'large-leap';
  description: string; // 日本語での説明
}

/** デフォルトの「大きな跳躍」とみなす半音数（1オクターブ超）。 */
const DEFAULT_LARGE_LEAP_SEMITONES = 13;

const PITCH_CLASS_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** MIDIノート番号を "G2" のような音名表記に変換する（C4=60基準）。 */
function midiToNoteName(pitch: number): string {
  const pitchClass = ((pitch % 12) + 12) % 12;
  const octave = Math.floor(pitch / 12) - 1;
  return `${PITCH_CLASS_NAMES[pitchClass]}${octave}`;
}

/**
 * notesを時系列順（startTick昇順）に見て、楽器/声域プロファイルの実用音域を
 * 外れているノート（too-high/too-low）と、直前のノートとの音程差が大きいノート（large-leap）を検出する。
 *
 * @param notes 検査対象のノート配列
 * @param profile 比較対象の楽器/声域プロファイル
 * @param largeLeapSemitones 「大きな跳躍」とみなす半音数のしきい値（以上で該当）。省略時は13。
 * @returns RangeIssueの配列。noteIndexは渡されたnotes配列内でのindex（時系列順ではない元のindex）。
 */
export function analyzeNotesAgainstInstrument(
  notes: MidiNoteEvent[],
  profile: InstrumentProfile,
  largeLeapSemitones: number = DEFAULT_LARGE_LEAP_SEMITONES,
): RangeIssue[] {
  const issues: RangeIssue[] = [];

  const sortedByTime = notes
    .map((note, index) => ({ note, index }))
    .sort((a, b) => a.note.startTick - b.note.startTick);

  let previousPitch: number | null = null;

  for (const { note, index } of sortedByTime) {
    if (note.pitch > profile.maxMidi) {
      issues.push({
        noteIndex: index,
        type: 'too-high',
        description: `${midiToNoteName(note.pitch)}は${profile.label}の実用音域の上限(${midiToNoteName(profile.maxMidi)})を超えています`,
      });
    } else if (note.pitch < profile.minMidi) {
      issues.push({
        noteIndex: index,
        type: 'too-low',
        description: `${midiToNoteName(note.pitch)}は${profile.label}の実用音域の下限(${midiToNoteName(profile.minMidi)})を下回っています`,
      });
    }

    if (previousPitch !== null) {
      const leap = Math.abs(note.pitch - previousPitch);
      if (leap >= largeLeapSemitones) {
        issues.push({
          noteIndex: index,
          type: 'large-leap',
          description: `直前の音(${midiToNoteName(previousPitch)})から${midiToNoteName(note.pitch)}へ${leap}半音の大きな跳躍があります`,
        });
      }
    }

    previousPitch = note.pitch;
  }

  return issues;
}
