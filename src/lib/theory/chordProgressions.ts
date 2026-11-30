// ============================================================================
// chordProgressions.ts
// 雰囲気タグ（MoodTagId）ごとに複数のコード進行バリエーション（度数パターン）を定義し、
// 指定小節数（4 or 8）分の ChordProgression を生成する。
//
// 「生成する」を押すたびに同じコードばかりになる問題を避けるため、
// ①バリエーション（度数パターン自体の違い）と②移調先キーの2軸をランダムに選ぶ。
// ただし1曲構成（songStructureGenerator）が1セクションを複数チャンクに分けて
// 呼び出す場合はセクション内で一貫性が必要なため、呼び出し側が
// pickRandomMoodVariant() で先に1回だけ選び、options で明示的に固定できるようにする。
//
// フェーズB: 各雰囲気6パターンへ拡充し、分数コード（bassOffset）を含む
// バリエーションも用意した。
// ============================================================================

import type { ChordProgression, ChordQuality, MoodTagId } from '../../types';
import { buildChordDefinition } from './chordUtils';

interface DegreeEntry {
  /** キーのトニックからの半音オフセット（0-11）。 */
  offset: number;
  quality: ChordQuality;
  /** 分数コード（オンコード）の最低音のオフセット（0-11）。省略時はoffsetと同じ（通常のコード）。 */
  bassOffset?: number;
}

/**
 * 雰囲気タグごとの度数パターン・バリエーション一覧。
 * 各バリエーションは4小節分の度数パターン（measureCount=8の場合は2周ループ）。
 */
const MOOD_VARIANTS: Record<MoodTagId, DegreeEntry[][]> = {
  // lofi_chill: ジャジーなローファイループ系。いずれもii/vi/IVを絡めたジャズ的な響き。
  lofi_chill: [
    // I-vi-ii-V
    [
      { offset: 0, quality: 'maj7' },
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // I-IV-ii-V
    [
      { offset: 0, quality: 'maj7' },
      { offset: 5, quality: 'maj7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // vi-ii-V-I（終止感を強めたターンアラウンド）
    [
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
      { offset: 0, quality: 'maj7' },
    ],
    // I-iii-IV-V（上行していくジャジーな進行）
    [
      { offset: 0, quality: 'maj7' },
      { offset: 4, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
      { offset: 7, quality: 'dom7' },
    ],
    // I/III-IV-ii-V（分数コードでベースが滑らかに上行する）
    [
      { offset: 0, quality: 'maj7', bassOffset: 4 },
      { offset: 5, quality: 'maj7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // vi-IV-ii-V（循環5度で下降していく定番ループ）
    [
      { offset: 9, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
  ],

  // emotional_ballad: 切ない定番進行系。
  emotional_ballad: [
    // vi-IV-I-V（原型）
    [
      { offset: 9, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
      { offset: 0, quality: 'maj7' },
      { offset: 7, quality: 'maj' },
    ],
    // I-V-vi-IV（いわゆる「4コード」）
    [
      { offset: 0, quality: 'maj7' },
      { offset: 7, quality: 'maj' },
      { offset: 9, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
    ],
    // vi-ii-V-I（循環5度進行で下降していく定番カデンツ）
    [
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
      { offset: 0, quality: 'maj7' },
    ],
    // I-iii-IV-V（高まっていく感情を表現する上行進行）
    [
      { offset: 0, quality: 'maj7' },
      { offset: 4, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
      { offset: 7, quality: 'maj' },
    ],
    // IV-I/III-ii-V（分数コードでベースが下降する定番バラード進行）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 0, quality: 'maj7', bassOffset: 4 },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // vi-IV-ii-V（素直な循環ループ）
    [
      { offset: 9, quality: 'min7' },
      { offset: 5, quality: 'maj7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
  ],

  // anime_rock_upbeat: 王道の4コード（I/IV/V/vi）を異なる並びで。
  anime_rock_upbeat: [
    // I-V-vi-IV（王道進行）
    [
      { offset: 0, quality: 'maj' },
      { offset: 7, quality: 'maj' },
      { offset: 9, quality: 'min' },
      { offset: 5, quality: 'maj' },
    ],
    // vi-IV-I-V（小室進行）
    [
      { offset: 9, quality: 'min' },
      { offset: 5, quality: 'maj' },
      { offset: 0, quality: 'maj' },
      { offset: 7, quality: 'maj' },
    ],
    // I-vi-IV-V（オールディーズ進行）
    [
      { offset: 0, quality: 'maj' },
      { offset: 9, quality: 'min' },
      { offset: 5, quality: 'maj' },
      { offset: 7, quality: 'maj' },
    ],
    // IV-V-iii-vi（もう一つの王道進行。アニソンで非常によく使われる並び）
    [
      { offset: 5, quality: 'maj' },
      { offset: 7, quality: 'maj' },
      { offset: 4, quality: 'min' },
      { offset: 9, quality: 'min' },
    ],
    // I-IV-V-IV（疾走感を出すシンプルな繰り返し）
    [
      { offset: 0, quality: 'maj' },
      { offset: 5, quality: 'maj' },
      { offset: 7, quality: 'maj' },
      { offset: 5, quality: 'maj' },
    ],
    // vi-IV-I/III-V（分数コードでベースが滑らかに上行するブリッジ風）
    [
      { offset: 9, quality: 'min' },
      { offset: 5, quality: 'maj' },
      { offset: 0, quality: 'maj', bassOffset: 4 },
      { offset: 7, quality: 'maj' },
    ],
  ],

  // midnight_drive_citypop: シティポップでよく使われる循環進行系。
  midnight_drive_citypop: [
    // ii-V-I-vi（原型）
    [
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
      { offset: 0, quality: 'maj7' },
      { offset: 9, quality: 'min7' },
    ],
    // I-vi-ii-V（定番の循環ループ）
    [
      { offset: 0, quality: 'maj7' },
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // iii-vi-ii-V（iiiから始める色気のあるオープニング）
    [
      { offset: 4, quality: 'min7' },
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // I-VI7-ii-V（セカンダリードミナントVI7を挟んだ洒落た循環）
    [
      { offset: 0, quality: 'maj7' },
      { offset: 9, quality: 'dom7' },
      { offset: 2, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // IV-iii-vi-ii（下降していくスムースな進行）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 4, quality: 'min7' },
      { offset: 9, quality: 'min7' },
      { offset: 2, quality: 'min7' },
    ],
    // I/III-IV-iv-I（分数コードのベース下降＋サブドミナントマイナーの借用和音）
    [
      { offset: 0, quality: 'maj7', bassOffset: 4 },
      { offset: 5, quality: 'maj7' },
      { offset: 5, quality: 'min7' },
      { offset: 0, quality: 'maj7' },
    ],
  ],

  // dark_serious: マイナーキーの不穏な進行系。
  dark_serious: [
    // i-bVI-bVII-iiø（原型）
    [
      { offset: 0, quality: 'min7' },
      { offset: 8, quality: 'maj' },
      { offset: 10, quality: 'maj' },
      { offset: 7, quality: 'min7b5' },
    ],
    // i-iv-v-bVI（マイナーIVとマイナーVで重さを強調）
    [
      { offset: 0, quality: 'min7' },
      { offset: 5, quality: 'min7' },
      { offset: 7, quality: 'min7' },
      { offset: 8, quality: 'maj7' },
    ],
    // i-viidim-iv-V（ハーモニックマイナーの導音ディミニッシュ＋ドミナントで劇伴的な緊張感）
    [
      { offset: 0, quality: 'min7' },
      { offset: 11, quality: 'dim7' },
      { offset: 5, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // i-iv-bVII-bIII（ナチュラルマイナーの循環カデンツ）
    [
      { offset: 0, quality: 'min7' },
      { offset: 5, quality: 'min7' },
      { offset: 10, quality: 'dom7' },
      { offset: 3, quality: 'maj7' },
    ],
    // i/bIII-iv-v-i（分数コードでベースを半音〜全音動かし、重く引きずるような緊張感を出す）
    [
      { offset: 0, quality: 'min7', bassOffset: 3 },
      { offset: 5, quality: 'min7' },
      { offset: 7, quality: 'min7' },
      { offset: 0, quality: 'min7' },
    ],
    // i-bVI-iv-V（ハーモニックマイナーのドミナントで強く終止する）
    [
      { offset: 0, quality: 'min7' },
      { offset: 8, quality: 'maj7' },
      { offset: 5, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
  ],

  // kawaii_future_bass: 丸サ進行をベースに固定し、派生パターンで変化を付ける
  // （丸サ進行そのものを使う機能、というユーザー要望に基づく）。
  kawaii_future_bass: [
    // IVmaj7-III7-VIm7-I7（丸サ進行・原型）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 4, quality: 'dom7' },
      { offset: 9, quality: 'min7' },
      { offset: 0, quality: 'dom7' },
    ],
    // IVmaj7-iii7-vi7-I（借用和音を使わないダイアトニックな簡易版）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 4, quality: 'min7' },
      { offset: 9, quality: 'min7' },
      { offset: 0, quality: 'maj7' },
    ],
    // IVmaj7-III7-VIm7-V7（次ループのIVへ滑らかにつながる変形）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 4, quality: 'dom7' },
      { offset: 9, quality: 'min7' },
      { offset: 7, quality: 'dom7' },
    ],
    // IVmaj7/VI-III7-VIm7-I7（分数コードでベースが滑らかに動く丸サ進行の変形）
    [
      { offset: 5, quality: 'maj7', bassOffset: 9 },
      { offset: 4, quality: 'dom7' },
      { offset: 9, quality: 'min7' },
      { offset: 0, quality: 'dom7' },
    ],
    // IVmaj7-III7-VIm9-II7（セカンダリードミナントII7で次ループのVへ向かう変形）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 4, quality: 'dom7' },
      { offset: 9, quality: 'min9' },
      { offset: 2, quality: 'dom7' },
    ],
    // IVmaj7-bVII7-VIm7-I7（III7をbVII7の借用和音に置き換えた変形）
    [
      { offset: 5, quality: 'maj7' },
      { offset: 10, quality: 'dom7' },
      { offset: 9, quality: 'min7' },
      { offset: 0, quality: 'dom7' },
    ],
  ],
};

export interface MoodProgressionChoice {
  variantIndex: number;
  keyPitchClass: number;
}

/**
 * 指定した雰囲気タグについて、バリエーション・移調先キーをランダムに1つ選ぶ。
 * 1曲構成のように同じ雰囲気で複数回チャンク生成する場合は、ここで選んだ結果を
 * generateChordProgression の options に渡してセクション内の一貫性を保つこと。
 */
export function pickRandomMoodVariant(moodTagId: MoodTagId): MoodProgressionChoice {
  const variants = MOOD_VARIANTS[moodTagId];
  return {
    variantIndex: Math.floor(Math.random() * variants.length),
    keyPitchClass: Math.floor(Math.random() * 12),
  };
}

/**
 * 指定の雰囲気タグ・小節数に対応する ChordProgression を生成する。
 * measureCount が8の場合は4小節の度数パターンを2周ループして8小節分を生成する。
 *
 * options を省略した場合はバリエーション・キーの両方をランダムに選ぶ
 * （＝同じ雰囲気で何度も生成しても毎回違う進行になる）。
 * セクション単位で一貫性を保ちたい呼び出し側は、pickRandomMoodVariant() で
 * 事前に選んだ結果を options として明示的に渡すこと。
 */
export function generateChordProgression(
  moodTagId: MoodTagId,
  measureCount: 4 | 8,
  options?: MoodProgressionChoice
): ChordProgression {
  const variants = MOOD_VARIANTS[moodTagId];
  const { variantIndex, keyPitchClass } = options ?? pickRandomMoodVariant(moodTagId);
  const variant = variants[variantIndex % variants.length];
  const loopCount = measureCount / variant.length;

  const progression: ChordProgression = [];
  for (let loop = 0; loop < loopCount; loop += 1) {
    variant.forEach((entry, indexInTemplate) => {
      const measureIndex = loop * variant.length + indexInTemplate;
      const rootPitchClass = (keyPitchClass + entry.offset + 12) % 12;
      const bassPitchClass = entry.bassOffset !== undefined ? (keyPitchClass + entry.bassOffset + 12) % 12 : undefined;
      progression.push(buildChordDefinition(measureIndex, rootPitchClass, entry.quality, bassPitchClass));
    });
  }

  return progression;
}

/**
 * generateChordProgressionは4/8小節単位でしか呼べないため、任意の小節数
 * （4の倍数）に対応するChordProgressionを、4/8小節チャンクに分割して
 * 複数回呼び出し、measureIndexをセクション内で0始まりの連番に振り直して
 * 連結したい呼び出し側（1曲まるごと生成・セクション追加時の自動生成）で
 * 共通して使うヘルパー。
 * variantIndexを省略した場合は呼び出しごとにランダムに選ぶ。
 */
export function buildChordProgressionForAnyMeasureCount(
  moodTagId: MoodTagId,
  measureCount: number,
  keyPitchClass: number,
  variantIndex?: number,
): ChordProgression {
  if (measureCount <= 0 || measureCount % 4 !== 0) {
    throw new Error(`measureCount must be a positive multiple of 4 (received ${measureCount})`);
  }

  const resolvedVariantIndex = variantIndex ?? pickRandomMoodVariant(moodTagId).variantIndex;

  const progression: ChordProgression = [];
  let remainingMeasures = measureCount;
  let measureOffset = 0;

  while (remainingMeasures > 0) {
    const chunkSize: 4 | 8 = remainingMeasures >= 8 ? 8 : 4;
    const chunk = generateChordProgression(moodTagId, chunkSize, { variantIndex: resolvedVariantIndex, keyPitchClass });

    chunk.forEach((chord, indexInChunk) => {
      progression.push({
        ...chord,
        measureIndex: measureOffset + indexInChunk,
      });
    });

    measureOffset += chunkSize;
    remainingMeasures -= chunkSize;
  }

  return progression;
}
