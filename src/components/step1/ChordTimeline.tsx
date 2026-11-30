import { Lock, Unlock } from 'lucide-react';
import type { ChordEvent, TimeSignature } from '@/types';
import { DEFAULT_TIME_SIGNATURE } from '@/types';
import { getMeasureIndexForTick, groupChordEventsByMeasure, isAnticipatedEvent, ticksPerMeasureOf } from '@/lib/theory';

export interface ChordTimelineProps {
  chordEvents: ChordEvent[];
  timeSignature?: TimeSignature;
  /**
   * セクションの正式な小節数。指定時は、chordEventsが届いていない末尾の空小節も
   * 表示に含める（省略時は、ChordEventが存在する範囲だけから小節数を推測するため、
   * 末尾の未生成の小節が表示から欠落することがある）。
   */
  measureCount?: number;
  /** ロック中の小節インデックス（0始まり）の集合。指定時のみロックアイコンを表示する。 */
  lockedMeasures?: Set<number>;
  /** ロックアイコンがクリックされたときに呼ばれる（省略時はロックUI自体を出さない）。 */
  onToggleLock?: (measureIndex: number) => void;
}

/**
 * コード進行を小節ごとのチップで並べる簡易タイムライン。
 * 構成・土台タブ内（雰囲気生成／有名進行から生成／1曲構成）の複数サブタブから利用する共通部品。
 * 1小節内に複数のChordEvent（動きあり・シンコペーション）がある場合は、
 * カード内を時間比率に応じて横分割表示する。シンコペーションで前の小節から
 * 食い込んでいるコードには「前食い」バッジを付ける。
 * onToggleLockを渡した場合のみ、各小節に「このコードを固定する」ロックアイコンを表示する
 * （フェーズB: 小節ロック機能。ロックした小節は再生成時に変更されない）。
 */
export default function ChordTimeline({
  chordEvents,
  timeSignature = DEFAULT_TIME_SIGNATURE,
  measureCount,
  lockedMeasures,
  onToggleLock,
}: ChordTimelineProps) {
  if (chordEvents.length === 0) return null;

  const ticksPerMeasure = ticksPerMeasureOf(timeSignature);
  const scannedMeasureCount = chordEvents.reduce(
    (max, e) => Math.max(max, getMeasureIndexForTick(e.startTick, ticksPerMeasure) + 1),
    0,
  );
  const effectiveMeasureCount = Math.max(measureCount ?? 0, scannedMeasureCount);
  const groups = groupChordEventsByMeasure(chordEvents, ticksPerMeasure, effectiveMeasureCount);

  return (
    <div className="flex flex-wrap gap-2">
      {groups.map((group) => {
        const isLocked = lockedMeasures?.has(group.measureIndex) ?? false;
        if (group.events.length === 0) {
          return (
            <div
              key={group.measureIndex}
              className="relative flex min-w-[64px] flex-col items-center justify-center rounded-lg border border-dashed border-surface-700 bg-surface-900/50 px-3 py-2"
            >
              <span className="text-[10px] text-slate-500">{group.measureIndex + 1}小節目</span>
              <span className="text-xs text-slate-600">（空）</span>
            </div>
          );
        }
        return (
          <div
            key={group.measureIndex}
            className={`relative flex min-w-[64px] flex-col items-stretch rounded-lg border ${
              isLocked ? 'border-amber-accent bg-amber-accent/10' : 'border-surface-700 bg-surface-800'
            }`}
          >
            {onToggleLock && (
              <button
                type="button"
                onClick={() => onToggleLock(group.measureIndex)}
                aria-label={isLocked ? `${group.measureIndex + 1}小節目のロックを解除` : `${group.measureIndex + 1}小節目を固定する`}
                title={isLocked ? 'ロック中（クリックで解除）' : 'クリックでこの小節を固定'}
                className={`absolute -right-1 -top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full ${
                  isLocked ? 'bg-amber-accent text-surface-950' : 'bg-surface-700 text-slate-400 hover:bg-surface-600'
                }`}
              >
                {isLocked ? <Lock size={10} /> : <Unlock size={10} />}
              </button>
            )}
            <span className="pt-2 text-center text-[10px] text-slate-500">{group.measureIndex + 1}小節目</span>
            <div className="flex items-stretch px-2 pb-2">
              {group.events.map((event, i) => {
                const anticipated = isAnticipatedEvent(event, ticksPerMeasure);
                return (
                  <div
                    key={event.id}
                    className={`flex flex-1 flex-col items-center px-1 ${i > 0 ? 'border-l border-surface-700' : ''}`}
                  >
                    {anticipated && (
                      <span className="rounded bg-rose-500/20 px-1 text-[8px] font-semibold text-rose-300">前食い</span>
                    )}
                    <span className="text-sm font-bold text-cyan-accent">{event.chord.chordName}</span>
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
