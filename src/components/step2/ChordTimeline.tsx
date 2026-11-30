// ============================================================================
// ChordTimeline.tsx
// Step2上部に表示する、コード進行を小節ごとの横一列ブロックで見せるタイムライン。
// 再生中は現在の再生位置に対応するChordEventをハイライトする。
// 1小節内に複数のChordEvent（動きあり・シンコペーション）がある場合は、
// カード内を時間比率に応じて横分割表示する。
// ============================================================================

import type { ChordEvent, TimeSignature } from '@/types';
import { getChordAtTick, getMeasureIndexForTick, groupChordEventsByMeasure, isAnticipatedEvent, ticksPerMeasureOf } from '@/lib/theory';

interface ChordTimelineProps {
  chordEvents: ChordEvent[];
  isPlaying: boolean;
  currentPlayheadTick: number;
  timeSignature: TimeSignature;
  /** セクションの正式な小節数（省略時は、ChordEventが届く範囲だけから推測するため、末尾の空小節が表示から欠落する）。 */
  measureCount?: number;
}

export default function ChordTimeline({
  chordEvents,
  isPlaying,
  currentPlayheadTick,
  timeSignature,
  measureCount,
}: ChordTimelineProps) {
  if (chordEvents.length === 0) {
    return null;
  }

  const ticksPerMeasure = ticksPerMeasureOf(timeSignature);
  const scannedMeasureCount = chordEvents.reduce(
    (max, e) => Math.max(max, getMeasureIndexForTick(e.startTick, ticksPerMeasure) + 1),
    0,
  );
  const effectiveMeasureCount = Math.max(measureCount ?? 0, scannedMeasureCount);
  const groups = groupChordEventsByMeasure(chordEvents, ticksPerMeasure, effectiveMeasureCount);
  const activeEventId = isPlaying ? getChordAtTick(chordEvents, currentPlayheadTick)?.id : undefined;

  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-lg border border-surface-700 bg-surface-900 p-2">
      {groups.map((group) => {
        if (group.events.length === 0) return null;
        return (
          <div key={group.measureIndex} className="flex min-w-[84px] flex-1 flex-col items-center gap-0.5">
            <span className="text-[10px] text-slate-500">小節{group.measureIndex + 1}</span>
            <div className="flex w-full flex-1 items-stretch gap-0.5">
              {group.events.map((event) => {
                const isActive = event.id === activeEventId;
                const anticipated = isAnticipatedEvent(event, ticksPerMeasure);
                return (
                  <div
                    key={event.id}
                    className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-md border px-1 py-2.5 transition ${
                      isActive
                        ? 'border-cyan-accent bg-cyan-accent/15 ring-1 ring-cyan-accent'
                        : 'border-surface-700 bg-surface-800'
                    }`}
                  >
                    {anticipated && (
                      <span className="rounded bg-rose-500/20 px-1 text-[8px] font-semibold text-rose-300">前食い</span>
                    )}
                    <span
                      className={`text-lg font-bold leading-tight ${isActive ? 'text-cyan-accent' : 'text-slate-100'}`}
                    >
                      {event.chord.chordName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
