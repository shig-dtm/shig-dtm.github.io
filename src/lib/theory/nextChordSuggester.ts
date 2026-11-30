// ============================================================================
// nextChordSuggester.ts
// 現在のコードから「次の一手」を提案する純粋ロジック。
// 簡易キー判定 + ダイアトニック機能和声テーブルに基づき、
// 「王道」「切ない」「劇的・転調」の3カテゴリで候補コードを生成する。
// ============================================================================

import type { ChordDefinition, ChordProgression, ChordQuality } from '../../types';
import { buildChordDefinition } from './chordUtils';

// ---------------------------------------------------------------------------
// キー判定
// ---------------------------------------------------------------------------

const MINOR_ISH_QUALITIES: ChordQuality[] = ['min', 'min7', 'min7b5', 'dim7'];
const MAJOR_ISH_QUALITIES: ChordQuality[] = ['maj', 'maj7', 'dom7', 'maj6'];

/**
 * 進行中のコードクオリティの出現比率から、簡易的にメジャー/マイナーキーと
 * その主音を推定する（完璧な調判定は目的としない簡易ヒューリスティック）。
 */
export function detectKeyFromProgression(progression: ChordProgression): {
  pitchClass: number;
  isMinor: boolean;
} {
  if (progression.length === 0) {
    return { pitchClass: 0, isMinor: false };
  }

  let minorCount = 0;
  let majorCount = 0;
  progression.forEach((chord) => {
    if (MINOR_ISH_QUALITIES.includes(chord.quality)) {
      minorCount += 1;
    } else if (MAJOR_ISH_QUALITIES.includes(chord.quality)) {
      majorCount += 1;
    }
  });

  if (minorCount > majorCount) {
    const lastChord = progression[progression.length - 1];
    return { pitchClass: lastChord.rootPitchClass, isMinor: true };
  }

  const firstChord = progression[0];
  return { pitchClass: firstChord.rootPitchClass, isMinor: false };
}

// ---------------------------------------------------------------------------
// ダイアトニック機能和声テーブル（キー主音からの半音オフセット = 度数）
// ---------------------------------------------------------------------------

/** メジャーキーの度数ごとのダイアトニッククオリティ。 */
const MAJOR_DEGREE_QUALITY: Record<number, ChordQuality> = {
  0: 'maj7', // I
  2: 'min7', // ii
  4: 'min7', // iii
  5: 'maj7', // IV
  7: 'dom7', // V
  9: 'min7', // vi
  11: 'min7b5', // vii
};

/** メジャーキーの度数ごとの表示用ローマ数字ラベル。 */
const MAJOR_DEGREE_ROMAN: Record<number, string> = {
  0: 'I',
  2: 'ii',
  4: 'iii',
  5: 'IV',
  7: 'V',
  9: 'vi',
  11: 'vii',
};

/** メジャーキーで「次に来やすい度数」のテーブル（1〜2件）。 */
const MAJOR_NEXT_DEGREES: Record<number, number[]> = {
  0: [5, 7], // I -> IV, V
  2: [7, 5], // ii -> V, IV
  4: [9, 5], // iii -> vi, IV
  5: [7, 0], // IV -> V, I
  7: [0, 9], // V -> I, vi
  9: [5, 2], // vi -> IV, ii
  11: [0], // vii -> I
};

/** マイナーキー（ナチュラルマイナー）の度数ごとのダイアトニッククオリティ。 */
const MINOR_DEGREE_QUALITY: Record<number, ChordQuality> = {
  0: 'min7', // i
  2: 'min7b5', // ii°
  3: 'maj7', // III
  5: 'min7', // iv
  7: 'min7', // v
  8: 'maj7', // VI
  10: 'dom7', // VII
};

/** マイナーキーの度数ごとの表示用ローマ数字ラベル。 */
const MINOR_DEGREE_ROMAN: Record<number, string> = {
  0: 'i',
  2: 'ii°',
  3: 'III',
  5: 'iv',
  7: 'v',
  8: 'VI',
  10: 'VII',
};

/** マイナーキーで「次に来やすい度数」のテーブル（1〜2件）。 */
const MINOR_NEXT_DEGREES: Record<number, number[]> = {
  0: [5, 10], // i -> iv, VII
  2: [7, 0], // ii° -> v, i
  3: [8, 10], // III -> VI, VII
  5: [7, 10], // iv -> v, VII
  7: [0, 8], // v -> i, VI
  8: [10, 0], // VI -> VII, i
  10: [0, 3], // VII -> i, III
};

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

function degreeOf(rootPitchClass: number, keyPitchClass: number): number {
  return normalizePitchClass(rootPitchClass - keyPitchClass);
}

function romanLabel(degree: number, isMinor: boolean, fallbackChordName: string): string {
  const table = isMinor ? MINOR_DEGREE_ROMAN : MAJOR_DEGREE_ROMAN;
  return table[degree] ?? fallbackChordName;
}

// ---------------------------------------------------------------------------
// 候補生成
// ---------------------------------------------------------------------------

export interface NextChordCandidate {
  category: '王道' | '切ない' | '劇的・転調';
  chord: ChordDefinition;
  reason: string;
}

/**
 * 現在のコードを起点に、「王道」「切ない」「劇的・転調」の3カテゴリで
 * 次のコード候補（3〜4件）を生成する。
 */
export function suggestNextChords(
  currentChord: ChordDefinition,
  keyPitchClass: number,
  isMinor: boolean,
  nextMeasureIndex: number
): NextChordCandidate[] {
  const candidates: NextChordCandidate[] = [];

  const currentDegree = degreeOf(currentChord.rootPitchClass, keyPitchClass);
  const currentRoman = romanLabel(currentDegree, isMinor, currentChord.chordName);

  // --- 「王道」: ダイアトニック機能和声に基づく自然な次の一手（1〜2件） ---
  const nextDegreesTable = isMinor ? MINOR_NEXT_DEGREES : MAJOR_NEXT_DEGREES;
  const degreeQualityTable = isMinor ? MINOR_DEGREE_QUALITY : MAJOR_DEGREE_QUALITY;
  const nextDegrees = nextDegreesTable[currentDegree] ?? [0];

  nextDegrees.forEach((nextDegree) => {
    const nextRoot = normalizePitchClass(keyPitchClass + nextDegree);
    const nextQuality = degreeQualityTable[nextDegree] ?? (isMinor ? 'min7' : 'maj7');
    const nextRoman = romanLabel(nextDegree, isMinor, '');
    const chord = buildChordDefinition(nextMeasureIndex, nextRoot, nextQuality);
    candidates.push({
      category: '王道',
      chord,
      reason: `王道の${currentRoman}→${nextRoman}の流れで、次の展開への自然なつなぎになります。`,
    });
  });

  // --- 「切ない」: 平行調・代理コード（1件） ---
  const isCurrentMajorish = MAJOR_ISH_QUALITIES.includes(currentChord.quality);
  if (isCurrentMajorish) {
    // メジャーコード -> その相対マイナー（ルート-3半音、min7）
    const relativeMinorRoot = normalizePitchClass(currentChord.rootPitchClass - 3);
    const chord = buildChordDefinition(nextMeasureIndex, relativeMinorRoot, 'min7');
    candidates.push({
      category: '切ない',
      chord,
      reason: `${currentChord.chordName}の相対マイナーである${chord.chordName}に移ることで、同じ響きの土台を保ったまま切なさを加えられます。`,
    });
  } else {
    // マイナーコード -> サブドミナントマイナー的な音（IVm相当、ルート+5半音）
    const subdominantMinorRoot = normalizePitchClass(currentChord.rootPitchClass + 5);
    const chord = buildChordDefinition(nextMeasureIndex, subdominantMinorRoot, 'min7');
    candidates.push({
      category: '切ない',
      chord,
      reason: `${currentChord.chordName}から見たサブドミナントマイナー(IVm相当)の${chord.chordName}に進むことで、より深い切なさを演出できます。`,
    });
  }

  // --- 「劇的・転調」: 半音または全音上に移動した同種コード（1件） ---
  const dramaticShift = currentChord.quality === 'dom7' ? 1 : 2; // 半音 or 全音
  const dramaticRoot = normalizePitchClass(currentChord.rootPitchClass + dramaticShift);
  const dramaticQuality: ChordQuality = 'dom7';
  const dramaticChord = buildChordDefinition(nextMeasureIndex, dramaticRoot, dramaticQuality);
  const shiftLabel = dramaticShift === 1 ? '半音' : '全音';
  candidates.push({
    category: '劇的・転調',
    chord: dramaticChord,
    reason: `${currentChord.chordName}から${shiftLabel}上の${dramaticChord.chordName}へ移ることで、キーから外れた意外性のある劇的な転調感を演出します。`,
  });

  return candidates;
}
