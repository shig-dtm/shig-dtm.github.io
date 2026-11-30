// ============================================================================
// noteName.ts
// Step2のピアノロールで使う「MIDIノート番号 → 音名+オクターブ表記」ヘルパー。
// 例: 60 → "C4", 61 → "C#4"
// ============================================================================

import { ROOT_NAMES } from '@/lib/theory';

/**
 * MIDIノート番号を音名+オクターブ表記の文字列に変換する。
 * MIDI60 = C4 を基準とする一般的な表記に合わせている。
 */
export function midiPitchToNoteName(pitch: number): string {
  const pitchClass = ((pitch % 12) + 12) % 12;
  const octave = Math.floor(pitch / 12) - 1;
  return `${ROOT_NAMES[pitchClass]}${octave}`;
}
