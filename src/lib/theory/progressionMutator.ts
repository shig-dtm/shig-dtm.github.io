// ============================================================================
// progressionMutator.ts
// 「冒険度」スライダー（0%王道 / 50%おしゃれ / 100%実験的）に応じて、既存の
// コード進行へ理論ベースの変異をかける純粋関数群。
// - 代理コード置換（I↔VIm7/IIIm7, IV↔IIm7）
// - セカンダリードミナント / ツーファイブ挿入
// - 借用和音（IVm7, bVI, bVII）
// - 分数コードによるベース順次進行化（スムーズなベースの歩み）
// 小節ロック対応: lockedMeasureIndicesに含まれる小節は変異の対象から除外する。
// ============================================================================

import type { ChordDefinition, ChordProgression, ChordQuality } from '../../types';
import { buildChordDefinition } from './chordUtils';

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

/** コードのルートが、指定キーから見て何度（0-11の半音オフセット）かを返す。 */
function degreeOffset(chord: ChordDefinition, keyPitchClass: number): number {
  return normalizePitchClass(chord.rootPitchClass - keyPitchClass);
}

// ---------------------------------------------------------------------------
// 代理コード置換（トニック代理・サブドミナント代理）
// ---------------------------------------------------------------------------

interface SubstituteCandidate {
  offset: number;
  quality: ChordQuality;
}

/** キー内の度数オフセットごとの代理コード候補（代理先が複数ある場合はランダムに1つ選ぶ）。 */
const SUBSTITUTE_TABLE: Record<number, SubstituteCandidate[]> = {
  0: [
    { offset: 9, quality: 'min7' }, // I -> VIm7
    { offset: 4, quality: 'min7' }, // I -> IIIm7
  ],
  9: [{ offset: 0, quality: 'maj7' }], // VIm7 -> I
  4: [{ offset: 0, quality: 'maj7' }], // IIIm7 -> I
  5: [{ offset: 2, quality: 'min7' }], // IV -> IIm7
  2: [{ offset: 5, quality: 'maj7' }], // IIm7 -> IV
};

function substituteChord(chord: ChordDefinition, keyPitchClass: number): ChordDefinition {
  const offset = degreeOffset(chord, keyPitchClass);
  const candidates = SUBSTITUTE_TABLE[offset];
  if (!candidates || candidates.length === 0) return chord;
  const pick = candidates[Math.floor(Math.random() * candidates.length)];
  return buildChordDefinition(chord.measureIndex, keyPitchClass + pick.offset, pick.quality);
}

// ---------------------------------------------------------------------------
// セカンダリードミナント / ツーファイブ挿入
// ---------------------------------------------------------------------------

/** 対象コードの直前に置く、そのコードへ向かうセカンダリードミナント(V7/x)を作る。 */
function secondaryDominantOf(target: ChordDefinition): ChordDefinition {
  return buildChordDefinition(target.measureIndex, target.rootPitchClass + 7, 'dom7');
}

/** 対象コードの直前に置く、そのコードへ向かうiim7（ツーファイブのii）を作る。 */
function secondaryTwoOf(target: ChordDefinition): ChordDefinition {
  return buildChordDefinition(target.measureIndex, target.rootPitchClass + 2, 'min7');
}

// ---------------------------------------------------------------------------
// 借用和音（サブドミナントマイナー・下方変化和音）
// ---------------------------------------------------------------------------

const BORROWED_CHORDS: SubstituteCandidate[] = [
  { offset: 5, quality: 'min7' }, // IVm7（サブドミナントマイナー）
  { offset: 8, quality: 'maj7' }, // bVImaj7
  { offset: 10, quality: 'dom7' }, // bVII7
];

function borrowChord(measureIndex: number, keyPitchClass: number): ChordDefinition {
  const pick = BORROWED_CHORDS[Math.floor(Math.random() * BORROWED_CHORDS.length)];
  return buildChordDefinition(measureIndex, keyPitchClass + pick.offset, pick.quality);
}

// ---------------------------------------------------------------------------
// 分数コードによるベース順次進行化
// ---------------------------------------------------------------------------

/**
 * fromChordのベース音が、toChordのルートへ向かって半音または全音で滑らかに
 * 近づけるピッチクラスがあれば、fromChordを「そのベース音を持つ分数コード」に
 * 差し替える（コードの機能・クオリティ自体は変えず、ベースだけを歩かせる）。
 */
function applyWalkingBass(fromChord: ChordDefinition, toChord: ChordDefinition): ChordDefinition {
  const fromRoot = fromChord.rootPitchClass;
  const toRoot = toChord.rootPitchClass;
  if (fromRoot === toRoot) return fromChord;

  const diff = normalizePitchClass(toRoot - fromRoot);
  // ルートから見て上向き1〜2半音、または下向き1〜2半音で次のルートに近づける経過音を探す。
  let passingOffset: number | null = null;
  if (diff === 1 || diff === 2) {
    passingOffset = diff; // 上行
  } else if (diff === 11 || diff === 10) {
    passingOffset = diff - 12; // 下行（-1 または -2）
  }
  if (passingOffset === null) return fromChord;

  const bassPitchClass = normalizePitchClass(fromRoot + passingOffset);
  return buildChordDefinition(fromChord.measureIndex, fromChord.rootPitchClass, fromChord.quality, bassPitchClass);
}

// ---------------------------------------------------------------------------
// メイン: mutateProgression
// ---------------------------------------------------------------------------

export interface MutateProgressionOptions {
  /** 変異を適用するうえで基準とするキー（0-11）。 */
  keyPitchClass: number;
  /** 冒険度（0=王道・変異なし 〜 100=実験的・変異多め）。 */
  adventureLevel: number;
  /** この小節インデックス（0始まり）は変異の対象から除外する。 */
  lockedMeasureIndices?: Set<number>;
}

/**
 * 冒険度に応じてコード進行へ理論ベースの変異をかける。
 * 0%なら変異なし（元の進行をそのまま返す）。値が大きいほど、代理コード置換・
 * セカンダリードミナント/ツーファイブ挿入・借用和音・分数コードによる
 * ベース順次進行化が、より高い確率・より強く適用される。
 * lockedMeasureIndicesに含まれる小節は一切変更しない。
 */
export function mutateProgression(progression: ChordProgression, options: MutateProgressionOptions): ChordProgression {
  const { keyPitchClass, adventureLevel, lockedMeasureIndices } = options;
  const probability = Math.max(0, Math.min(100, adventureLevel)) / 100;
  if (probability <= 0) return progression;

  const isLocked = (measureIndex: number) => lockedMeasureIndices?.has(measureIndex) ?? false;

  let result: ChordProgression = progression.map((chord) => {
    if (isLocked(chord.measureIndex)) return chord;

    const roll = Math.random();
    if (roll < probability * 0.35) {
      return substituteChord(chord, keyPitchClass);
    }
    if (roll < probability * 0.55) {
      return borrowChord(chord.measureIndex, keyPitchClass);
    }
    return chord;
  });

  // セカンダリードミナント/ツーファイブ挿入: 各小節について、次の小節へ進む直前に
  // 確率的に差し替える（最後の小節は「次」が無いため対象外）。
  result = result.map((chord, i) => {
    if (isLocked(chord.measureIndex)) return chord;
    if (i >= result.length - 1) return chord;
    const roll = Math.random();
    if (roll < probability * 0.25) {
      return Math.random() < 0.5 ? secondaryDominantOf(result[i + 1]) : secondaryTwoOf(result[i + 1]);
    }
    return chord;
  });

  // 分数コードによるベース順次進行化: 確率的に、次の小節へ向けてベースを歩かせる。
  result = result.map((chord, i) => {
    if (isLocked(chord.measureIndex)) return chord;
    if (i >= result.length - 1) return chord;
    if (Math.random() < probability * 0.3) {
      return applyWalkingBass(chord, result[i + 1]);
    }
    return chord;
  });

  return result;
}
