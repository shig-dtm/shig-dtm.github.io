// ============================================================================
// arrangementAdjustments.ts
// 生成済みのコード進行を「もっとおしゃれに」「明るく」といった簡単な
// アレンジ調整で変換するユーティリティ。いずれも破壊的変更をせず、
// 新しい ChordProgression 配列を返す。
// ============================================================================

import type { ChordDefinition, ChordEvent, ChordProgression, ChordQuality } from '../../types';
import { buildChordDefinition } from './chordUtils';
import { remapChordEventQualities } from './chordEvents';

/**
 * 「もっとおしゃれにする」: maj→maj7、min→min7 にアップグレードし、
 * すでに7thコードの場合はさらに9thコードへアップグレードする
 * （maj7→maj9、min7→min9、dom7→dom9）。
 * 有名進行やKawaii Future Bassのように最初からmaj7/min7/dom7で
 * 構成された進行でも、ボタンを押すたびに確実に変化が感じられるようにする。
 */
const FANCIER_QUALITY_MAP: Partial<Record<ChordQuality, ChordQuality>> = {
  maj: 'maj7',
  min: 'min7',
  maj7: 'maj9',
  min7: 'min9',
  dom7: 'dom9',
};

/** 「明るくする」: マイナー系クオリティをメジャー系クオリティへ変換する。 */
const BRIGHTER_QUALITY_MAP: Partial<Record<ChordQuality, ChordQuality>> = {
  min7: 'maj7',
  min6: 'maj6',
  min: 'maj',
  min7b5: 'dom7',
  dim7: 'dom7',
};

function remapProgression(
  progression: ChordProgression,
  qualityMap: Partial<Record<ChordQuality, ChordQuality>>
): ChordProgression {
  return progression.map((chord: ChordDefinition) => {
    const nextQuality = qualityMap[chord.quality] ?? chord.quality;
    return buildChordDefinition(chord.measureIndex, chord.rootPitchClass, nextQuality, chord.bassPitchClass);
  });
}

/**
 * コード進行を「もっとおしゃれに」する。
 * maj→maj7, min→min7 にアップグレードし、maj6/min6や既にセブンス系の
 * クオリティ（maj7/min7/dom7/min7b5/dim7/sus4）はそのまま維持する。
 * 元の配列は変更せず、新しい配列を返す。
 */
export function adjustMakeFancier(progression: ChordProgression): ChordProgression {
  return remapProgression(progression, FANCIER_QUALITY_MAP);
}

/**
 * コード進行を「明るく」する。
 * min7→maj7, min6→maj6, min→maj, min7b5→dom7, dim7→dom7 に変換する。
 * すでに長調系（maj/maj6/maj7/dom7/sus4）のクオリティはそのまま維持する。
 * 元の配列は変更せず、新しい配列を返す。
 */
export function adjustMakeBrighter(progression: ChordProgression): ChordProgression {
  return remapProgression(progression, BRIGHTER_QUALITY_MAP);
}

/** adjustMakeFancierのChordEvent[]版（セクションに保存済みのコードタイムラインへ直接適用する）。 */
export function adjustMakeFancierEvents(events: ChordEvent[]): ChordEvent[] {
  return remapChordEventQualities(events, FANCIER_QUALITY_MAP);
}

/** adjustMakeBrighterのChordEvent[]版（セクションに保存済みのコードタイムラインへ直接適用する）。 */
export function adjustMakeBrighterEvents(events: ChordEvent[]): ChordEvent[] {
  return remapChordEventQualities(events, BRIGHTER_QUALITY_MAP);
}
