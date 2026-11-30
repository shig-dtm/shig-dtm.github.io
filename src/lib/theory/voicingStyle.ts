// ============================================================================
// voicingStyle.ts
// 「響きスタイル」（ストレート／都会的／ワイド・EDM向け）の選択に対応する変換。
// 破壊的変更をせず、新しい配列を返す純粋関数のみで構成する。
// 「切り替えリズム」（標準／動きあり／シンコペーション）は、フェーズCで
// ChordEvent[]の生成段階（chordEvents.tsのprogressionToChordEvents）で
// データとして正確に表現するようになったため、ここでは扱わない。
// ============================================================================

import type { ChordProgression, ChordQuality, VoicingStyle } from '../../types';
import { buildChordDefinition } from './chordUtils';

export type { VoicingStyle, HarmonicRhythmStyle } from '../../types';

/** 「ストレート（3和音中心）」: 7th/9th系クオリティを基本の3和音へ単純化する。 */
const STRAIGHT_QUALITY_MAP: Partial<Record<ChordQuality, ChordQuality>> = {
  maj7: 'maj',
  maj9: 'maj',
  maj6: 'maj',
  min7: 'min',
  min9: 'min',
  min6: 'min',
  dom7: 'maj',
  dom9: 'maj',
};

/** 「都会的（7th/9th/add9）」: 3和音・7thを9th系へ格上げする（既存の「もっとおしゃれにする」と同系統）。 */
const URBAN_QUALITY_MAP: Partial<Record<ChordQuality, ChordQuality>> = {
  maj: 'maj7',
  min: 'min7',
  maj7: 'maj9',
  min7: 'min9',
  dom7: 'dom9',
};

/**
 * コード進行へ「響きスタイル」を適用する。
 * - straight: 7th/9th等を基本3和音へ単純化
 * - urban: 3和音・7thを9th系へ格上げ（都会的・おしゃれな響き）
 * - wide: クオリティは変えず、構成音を上下に広げたワイドボイシングにする
 *   （EDM/ポップスでよく使われる、低いルート＋高いトップノートの開離配置）
 */
export function applyVoicingStyle(progression: ChordProgression, style: VoicingStyle): ChordProgression {
  if (style === 'straight') {
    return progression.map((chord) =>
      buildChordDefinition(
        chord.measureIndex,
        chord.rootPitchClass,
        STRAIGHT_QUALITY_MAP[chord.quality] ?? chord.quality,
        chord.bassPitchClass,
      ),
    );
  }
  if (style === 'urban') {
    return progression.map((chord) =>
      buildChordDefinition(
        chord.measureIndex,
        chord.rootPitchClass,
        URBAN_QUALITY_MAP[chord.quality] ?? chord.quality,
        chord.bassPitchClass,
      ),
    );
  }
  // wide: クオリティ・ベースはそのまま、構成音配列だけを広げる。
  return progression.map((chord) => {
    if (chord.chordToneMidis.length < 2) return chord;
    const widened = [...chord.chordToneMidis];
    widened[0] -= 12; // 最低音をさらに1オクターブ下げる
    widened[widened.length - 1] += 12; // 最高音をさらに1オクターブ上げる
    return { ...chord, chordToneMidis: widened };
  });
}
