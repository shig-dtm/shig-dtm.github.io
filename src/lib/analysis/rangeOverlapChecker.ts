// ============================================================================
// rangeOverlapChecker.ts
// 「バランス診断」機能: 音域かぶり（周波数衝突）チェッカー。
// コード伴奏(accompaniment)とベース(bass)が、時間的に重なりつつ
// どちらも低音域で鳴っている箇所を検出する。
// ============================================================================

import type { MidiNoteEvent, MidiTrackKind, TimeSignature } from '../../types';
import { DEFAULT_TIME_SIGNATURE, TICKS_PER_QUARTER_NOTE } from '../../types';

/** 低音域の重なり（周波数衝突）に関する警告1件分の情報。 */
export interface RangeOverlapWarning {
  measureIndex: number;
  trackA: MidiTrackKind;
  trackB: MidiTrackKind;
  pitchA: number;
  pitchB: number;
  description: string; // 日本語の警告文（例: "2小節目: コード伴奏(G2)とベース(G2)が同じ低音域で重なっています"）
}

/** 低音域かぶりチェックの対象となる、デフォルトの音域しきい値（C3=48）。 */
const DEFAULT_LOW_REGISTER_THRESHOLD = 48;

const TRACK_LABELS: Record<MidiTrackKind, string> = {
  accompaniment: 'コード伴奏',
  melody: 'メロディ',
  bass: 'ベース',
  'counter-melody': '対旋律',
  drums: 'ドラム',
};

const PITCH_CLASS_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

/** MIDIノート番号を "G2" のような音名表記に変換する（C4=60基準）。 */
function midiToNoteName(pitch: number): string {
  const pitchClass = ((pitch % 12) + 12) % 12;
  const octave = Math.floor(pitch / 12) - 1;
  return `${PITCH_CLASS_NAMES[pitchClass]}${octave}`;
}

/** 1小節あたりのティック数を求める。 */
function ticksPerMeasure(timeSignature: TimeSignature): number {
  return timeSignature.numerator * ((TICKS_PER_QUARTER_NOTE * 4) / timeSignature.denominator);
}

/**
 * コード伴奏(accompaniment)とベース(bass)トラックを総当たりで調べ、
 * 時間的に重なっており、かつ両方のピッチが低音域しきい値以下のノート組み合わせを警告として返す。
 *
 * @param tracks トラック種別ごとのノート配列（MidiNoteEventのstartTick/durationTicksは同一基準上であること）
 * @param timeSignature tick→小節番号の逆算に使う拍子。省略時はDEFAULT_TIME_SIGNATURE。
 * @param lowRegisterThreshold 低音域とみなすMIDIノート番号の上限（これ以下を低音域とみなす）。省略時は48(C3)。
 */
export function detectLowRegisterOverlaps(
  tracks: Partial<Record<MidiTrackKind, MidiNoteEvent[]>>,
  timeSignature: TimeSignature = DEFAULT_TIME_SIGNATURE,
  lowRegisterThreshold: number = DEFAULT_LOW_REGISTER_THRESHOLD,
): RangeOverlapWarning[] {
  const accompanimentNotes = tracks.accompaniment ?? [];
  const bassNotes = tracks.bass ?? [];
  const measureTicks = ticksPerMeasure(timeSignature);
  const warnings: RangeOverlapWarning[] = [];

  for (const noteA of accompanimentNotes) {
    if (noteA.pitch > lowRegisterThreshold) continue;
    const endA = noteA.startTick + noteA.durationTicks;

    for (const noteB of bassNotes) {
      if (noteB.pitch > lowRegisterThreshold) continue;
      const endB = noteB.startTick + noteB.durationTicks;

      const overlaps = noteA.startTick < endB && noteB.startTick < endA;
      if (!overlaps) continue;

      const overlapStartTick = Math.max(noteA.startTick, noteB.startTick);
      const measureIndex = measureTicks > 0 ? Math.floor(overlapStartTick / measureTicks) : 0;

      warnings.push({
        measureIndex,
        trackA: 'accompaniment',
        trackB: 'bass',
        pitchA: noteA.pitch,
        pitchB: noteB.pitch,
        description: `${measureIndex + 1}小節目: ${TRACK_LABELS.accompaniment}(${midiToNoteName(noteA.pitch)})と${TRACK_LABELS.bass}(${midiToNoteName(noteB.pitch)})が同じ低音域で重なっています`,
      });
    }
  }

  return warnings;
}

/**
 * 指定ノート配列の全ノートのピッチを+12（1オクターブ上げる）する。
 * +12した結果が127（MIDIノート番号の最大値）を超える場合は、安全策としてそのノートのピッチのみ据え置く。
 * 破壊的変更はせず、新しい配列を返す。
 */
export function raiseTrackByOctave(notes: MidiNoteEvent[]): MidiNoteEvent[] {
  return notes.map((note) => {
    const raisedPitch = note.pitch + 12;
    if (raisedPitch > 127) {
      return { ...note };
    }
    return { ...note, pitch: raisedPitch };
  });
}
