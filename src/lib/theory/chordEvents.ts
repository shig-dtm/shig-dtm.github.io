// ============================================================================
// chordEvents.ts
// ChordEvent[]（セクション先頭からの相対Tickで開始位置・長さを持つコード配列）を
// 扱う純粋関数群。「1小節＝1コード」の配列インデックス前提を廃止し、
// 伴奏・ベースライン・対旋律・当たり音判定・タイムラインUIが共通で使う
// 唯一の参照ロジックをここに集約する。
// ============================================================================

import type { ChordDefinition, ChordEvent, ChordProgression, HarmonicRhythmStyle, TimeSignature } from '../../types';
import { TICKS_PER_QUARTER_NOTE } from '../../types';
import { buildChordDefinition } from './chordUtils';

export function ticksPerMeasureOf(timeSignature: TimeSignature): number {
  return timeSignature.numerator * ((TICKS_PER_QUARTER_NOTE * 4) / timeSignature.denominator);
}

let eventIdCounter = 0;

/**
 * ChordEventのid を発行する（モジュール内の単純なインクリメンタルカウンタのみを使い、
 * Math.random()は使わない。コード進行生成はMath.random()の呼び出し順序に依存した
 * 決定的テスト（固定シーケンスでのゴールデン値検証）を行うため、id発行がその消費順序へ
 * 影響を与えないようにするための意図的な設計）。
 */
function generateChordEventId(): string {
  eventIdCounter += 1;
  return `chordevent-${eventIdCounter}`;
}

export function createChordEvent(chord: ChordDefinition, startTick: number, durationTick: number): ChordEvent {
  return { id: generateChordEventId(), chord, startTick, durationTick };
}

/** 指定Tickの時点で鳴っているChordEventを返す（startTick <= tick < startTick+durationTick）。 */
export function getChordAtTick(events: ChordEvent[], tick: number): ChordEvent | undefined {
  return events.find((e) => tick >= e.startTick && tick < e.startTick + e.durationTick);
}

/** 指定Tickが属する小節インデックス（0始まり）を返す。 */
export function getMeasureIndexForTick(tick: number, ticksPerMeasure: number): number {
  if (ticksPerMeasure <= 0) return 0;
  return Math.floor(tick / ticksPerMeasure);
}

/**
 * 指定の小節インデックスに（開始位置が）属するChordEventをすべて返す。
 * シンコペーション等で前の小節から食い込んでいるイベントは、その食い込み先の
 * 小節には含まれない（開始位置の小節に属する、というChordEventの定義に従う）。
 */
export function getChordsInMeasure(events: ChordEvent[], measureIndex: number, ticksPerMeasure: number): ChordEvent[] {
  const measureStart = measureIndex * ticksPerMeasure;
  const measureEnd = measureStart + ticksPerMeasure;
  return events
    .filter((e) => e.startTick >= measureStart && e.startTick < measureEnd)
    .sort((a, b) => a.startTick - b.startTick);
}

/** ChordEvent配列全体の終端Tick（最後のイベントの終わり）を返す。空配列なら0。 */
export function getTotalDurationTicks(events: ChordEvent[]): number {
  return events.reduce((max, e) => Math.max(max, e.startTick + e.durationTick), 0);
}

/**
 * 「1小節1コード」の簡易ChordProgression（measureIndexベース）を、
 * 切り替えリズム（harmonicRhythm）に応じた本物のChordEvent[]へ変換する。
 * - standard: そのまま1小節1イベント。
 * - half-measure-change: 各小節を前半・後半の2イベントに分割し、後半で同じ和音を
 *   再アタックする（動きを出す。和音自体は変えない簡易実装）。
 * - syncopated: 各小節の頭（先頭の小節を除く）を8分音符分前倒しし、直前の小節の
 *   終わりを同じ分だけ短くする（4拍目裏からの食い込み＝アンティシペーション）。
 */
export function progressionToChordEvents(
  progression: ChordProgression,
  ticksPerMeasure: number,
  style: HarmonicRhythmStyle,
): ChordEvent[] {
  const sorted = [...progression].sort((a, b) => a.measureIndex - b.measureIndex);
  const base: ChordEvent[] = sorted.map((chord) =>
    createChordEvent(chord, chord.measureIndex * ticksPerMeasure, ticksPerMeasure),
  );

  if (style === 'standard' || base.length === 0) {
    return base;
  }

  if (style === 'half-measure-change') {
    const halfMeasureTick = ticksPerMeasure / 2;
    const result: ChordEvent[] = [];
    for (const event of base) {
      result.push(createChordEvent(event.chord, event.startTick, halfMeasureTick));
      result.push(createChordEvent(event.chord, event.startTick + halfMeasureTick, event.durationTick - halfMeasureTick));
    }
    return result;
  }

  // syncopated: 2番目以降の各イベントの開始位置を8分音符分前倒しし、
  // 直前のイベントの長さをその分だけ短くする（終わりの位置は変えない）。
  const eighthNoteTicks = TICKS_PER_QUARTER_NOTE / 2;
  const result: ChordEvent[] = base.map((event) => ({ ...event }));
  for (let i = 1; i < result.length; i += 1) {
    const current = result[i];
    const previous = result[i - 1];
    const shift = Math.min(eighthNoteTicks, current.startTick - previous.startTick - 1);
    if (shift <= 0) continue;
    current.startTick -= shift;
    current.durationTick += shift;
    previous.durationTick -= shift;
  }
  return result;
}

/**
 * ChordEvent[]を小節単位でグルーピングする（タイムラインUI表示用）。
 * measureCountを指定した範囲まで、イベントが無い小節も空配列として含める。
 */
export interface MeasureGroup {
  measureIndex: number;
  events: ChordEvent[];
}

export function groupChordEventsByMeasure(
  events: ChordEvent[],
  ticksPerMeasure: number,
  measureCount: number,
): MeasureGroup[] {
  const groups: MeasureGroup[] = Array.from({ length: measureCount }, (_, measureIndex) => ({
    measureIndex,
    events: [],
  }));
  for (const event of events) {
    const measureIndex = getMeasureIndexForTick(event.startTick, ticksPerMeasure);
    if (measureIndex >= 0 && measureIndex < measureCount) {
      groups[measureIndex].events.push(event);
    }
  }
  for (const group of groups) {
    group.events.sort((a, b) => a.startTick - b.startTick);
  }
  return groups;
}

/** イベントが、その開始する小節の頭より前から食い込んでいる（シンコペーション）かどうか。 */
export function isAnticipatedEvent(event: ChordEvent, ticksPerMeasure: number): boolean {
  const measureStart = getMeasureIndexForTick(event.startTick, ticksPerMeasure) * ticksPerMeasure;
  return event.startTick < measureStart;
}

/**
 * ロックされた小節のChordEventを維持しつつ、ロックされていない小節は
 * newEventsの内容に差し替えた新しいChordEvent[]を返す。
 *
 * 判定には各ChordEventの`chord.measureIndex`（コードが本来属する小節。
 * progressionToChordEvents がイベントを生成する元になった、syncopated等の
 * Tick前倒しの影響を受けない値）を使う。startTickだけで判定すると、
 * syncopatedスタイルでは2番目以降のイベントの開始位置が8分音符分前の小節へ
 * 食い込むため、getMeasureIndexForTick(startTick, ...)が実際より1小節分
 * 手前の小節番号を返してしまい、ロック対象の小節がずれてしまう
 * （ロックしていない隣の小節に古いコードが残る／新しいコードが消える）。
 */
export function mergeLockedMeasureEvents(
  oldEvents: ChordEvent[],
  newEvents: ChordEvent[],
  lockedMeasures: number[],
  // 現在の実装では使わないが、呼び出し側のシグネチャ互換のため維持する。
  _ticksPerMeasure: number,
): ChordEvent[] {
  if (lockedMeasures.length === 0) return newEvents;
  const lockedSet = new Set(lockedMeasures);
  const measureIndexOf = (e: ChordEvent) => e.chord.measureIndex;

  const keptOld = oldEvents.filter((e) => lockedSet.has(measureIndexOf(e)));
  // ロックした小節にoldEvents側の実データが無い場合（例：生成前の空小節をロックした場合）、
  // 維持すべき内容が存在しないため、その小節はnewEventsの内容を消さずに残す
  // （ロックは「古い内容を守る」ためのものであり、「新しい内容を無条件に消す」ものではない）。
  const coveredByOld = new Set(keptOld.map(measureIndexOf));
  const keptNew = newEvents.filter((e) => !lockedSet.has(measureIndexOf(e)) || !coveredByOld.has(measureIndexOf(e)));
  return [...keptOld, ...keptNew].sort((a, b) => a.startTick - b.startTick);
}

/** ChordEvent[]を単純な「1小節1コード」ChordProgressionへ変換する（キー判定・次コード提案等の軽量な用途向け）。 */
export function chordEventsToProgression(events: ChordEvent[]): ChordProgression {
  return events.map((e) => e.chord);
}

/** ChordEvent配列の各要素を、指定のクオリティ変換マップに従って差し替えた新しい配列を返す。 */
export function remapChordEventQualities(
  events: ChordEvent[],
  qualityMap: Partial<Record<ChordDefinition['quality'], ChordDefinition['quality']>>,
): ChordEvent[] {
  return events.map((event) => {
    const nextQuality = qualityMap[event.chord.quality] ?? event.chord.quality;
    const nextChord = buildChordDefinition(
      event.chord.measureIndex,
      event.chord.rootPitchClass,
      nextQuality,
      event.chord.bassPitchClass,
    );
    return { ...event, chord: nextChord };
  });
}
