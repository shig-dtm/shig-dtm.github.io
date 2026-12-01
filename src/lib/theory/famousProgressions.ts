// ============================================================================
// famousProgressions.ts
// 有名コード進行（王道進行・小室進行・丸サ進行・カノン進行）を、
// 指定したキー（ルートのピッチクラス）・小節数で生成する。
//
// 各進行はメジャーキーの主音からの度数（半音オフセット）＋コードクオリティの
// テンプレートとして定義し、buildChordDefinition に渡すルートを
// (keyPitchClass + semitoneOffset) だけ移調することで任意のキーに対応する。
// ============================================================================

import type { ChordProgression, ChordQuality, FamousProgressionId } from '../../types';
import { buildChordDefinition } from './chordUtils';

interface DegreeEntry {
  semitoneOffset: number; // メジャーキーの主音からの半音オフセット（0=I, 2=ii, 4=iii, 5=IV, 7=V, 9=vi, 11=vii）
  quality: ChordQuality;
}

/**
 * 進行ごとの度数テンプレート（1小節1コード想定）。
 * 丸サ進行のIII7・I7はダイアトニックではないセカンダリードミナント（III7はVIm、I7はIVへのV7）。
 */
const FAMOUS_PROGRESSION_TEMPLATES: Record<FamousProgressionId, DegreeEntry[]> = {
  // 王道進行: IVmaj7 - V7 - iii7 - vi7
  oudou: [
    { semitoneOffset: 5, quality: 'maj7' }, // IV
    { semitoneOffset: 7, quality: 'dom7' }, // V7
    { semitoneOffset: 4, quality: 'min7' }, // iii7
    { semitoneOffset: 9, quality: 'min7' }, // vi7
  ],

  // 小室進行: vi - IV - V - I
  komuro: [
    { semitoneOffset: 9, quality: 'min7' }, // vi
    { semitoneOffset: 5, quality: 'maj7' }, // IV
    { semitoneOffset: 7, quality: 'dom7' }, // V7
    { semitoneOffset: 0, quality: 'maj' }, // I
  ],

  // 丸サ進行: IVmaj7 - III7(借用) - VIm7 - I7(借用)
  marusa: [
    { semitoneOffset: 5, quality: 'maj7' }, // IVmaj7
    { semitoneOffset: 4, quality: 'dom7' }, // III7（非ダイアトニック、セカンダリードミナント）
    { semitoneOffset: 9, quality: 'min7' }, // VIm7
    { semitoneOffset: 0, quality: 'dom7' }, // I7（非ダイアトニック、次のIVへ向かう借用和音）
  ],

  // カノン進行: I - V - vi - iii - IV - I - IV - V
  canon: [
    { semitoneOffset: 0, quality: 'maj' }, // I
    { semitoneOffset: 7, quality: 'maj' }, // V
    { semitoneOffset: 9, quality: 'min' }, // vi
    { semitoneOffset: 4, quality: 'min' }, // iii
    { semitoneOffset: 5, quality: 'maj' }, // IV
    { semitoneOffset: 0, quality: 'maj' }, // I
    { semitoneOffset: 5, quality: 'maj' }, // IV
    { semitoneOffset: 7, quality: 'maj' }, // V
  ],
};

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

/**
 * 指定の有名進行・キー（ピッチクラス0-11）・小節数から ChordProgression を生成する。
 * measureCountが進行のコード数（4 or 8）より多い場合はループして埋める。
 */
export function generateFamousProgression(
  progressionId: FamousProgressionId,
  keyPitchClass: number,
  measureCount: number
): ChordProgression {
  const template = FAMOUS_PROGRESSION_TEMPLATES[progressionId];
  const progression: ChordProgression = [];

  for (let measureIndex = 0; measureIndex < measureCount; measureIndex += 1) {
    const entry = template[measureIndex % template.length];
    const rootPitchClass = normalizePitchClass(keyPitchClass + entry.semitoneOffset);
    progression.push(buildChordDefinition(measureIndex, rootPitchClass, entry.quality));
  }

  return progression;
}
