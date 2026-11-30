// ============================================================================
// PianoRollGrid.tsx
// Step2のメインUI：インタラクティブ・ピアノロール。
// - 縦軸: MIDIノート48〜83（3オクターブ）
// - 横軸: 16分音符グリッド（measureCount分の全小節）
// - 各セルは、そのセルが属する小節のコードに対する「当たり音判定」で色分け
// - メロディノートのオーバーレイ表示・クリックでの追加/削除・試聴・再生ヘッド同期
// ============================================================================

import { useMemo, useState } from 'react';
import type { ChordEvent, MidiNoteEvent, NoteRole, TimeSignature } from '@/types';
import { TICKS_PER_QUARTER_NOTE } from '@/types';
import { chordEventsToProgression, classifyNoteForChordInKey, detectKeyFromProgression, getChordAtTick, totalTicksForMeasures } from '@/lib/theory';
import { midiPitchToNoteName } from './noteName';

/** ピアノロールに表示する音域（MIDIノート番号、48〜83の3オクターブ）。 */
const MIN_PITCH = 48;
const MAX_PITCH = 83;

/** 1セル = 16分音符1個分のティック数（グリッドの最小分解能）。 */
const CELL_TICKS = TICKS_PER_QUARTER_NOTE / 4;

const CELL_WIDTH_PX = 22;
const CELL_HEIGHT_PX = 20;
const LABEL_WIDTH_PX = 46;

/** 配置するMIDIノートの長さの選択肢（クリックで置くノートの音価）。 */
interface DurationOption {
  label: string;
  ticks: number;
}

const DURATION_OPTIONS: DurationOption[] = [
  { label: '16分', ticks: CELL_TICKS },
  { label: '8分', ticks: CELL_TICKS * 2 },
  { label: '付点8分', ticks: CELL_TICKS * 3 },
  { label: '4分', ticks: CELL_TICKS * 4 },
  { label: '付点4分', ticks: CELL_TICKS * 6 },
  { label: '2分', ticks: CELL_TICKS * 8 },
  { label: '全音符', ticks: CELL_TICKS * 16 },
];

const DEFAULT_DURATION_TICKS = CELL_TICKS * 4; // 4分音符

const ROLE_BG_CLASS: Record<NoteRole, string> = {
  'chord-tone': 'bg-emerald-600/40',
  tension: 'bg-sky-600/40',
  avoid: 'bg-rose-700/30',
  'out-of-scale': 'bg-slate-700/20',
};

interface PianoRollGridProps {
  chordEvents: ChordEvent[];
  melodyNotes: MidiNoteEvent[];
  toggleMelodyNote: (pitch: number, startTick: number, durationTicks: number) => void;
  previewNote: (midiPitch: number) => Promise<void>;
  isPlaying: boolean;
  currentPlayheadTick: number;
  timeSignature: TimeSignature;
  measureCount: number;
}

export default function PianoRollGrid({
  chordEvents,
  melodyNotes,
  toggleMelodyNote,
  previewNote,
  isPlaying,
  currentPlayheadTick,
  timeSignature,
  measureCount,
}: PianoRollGridProps) {
  const [selectedDurationTicks, setSelectedDurationTicks] = useState(DEFAULT_DURATION_TICKS);

  const totalTicks = totalTicksForMeasures(measureCount, timeSignature);
  const ticksPerMeasure = totalTicksForMeasures(1, timeSignature);
  const columnCount = Math.max(1, Math.round(totalTicks / CELL_TICKS));
  const columnsPerMeasure = Math.max(1, Math.round(ticksPerMeasure / CELL_TICKS));
  // 1拍あたりのセル数（拍の目盛りを小節線より弱く、16分グリッドより強く表示するため）。
  // 6/8のような複合拍子は「付点4分＝8分音符3つ」を1拍として扱う。
  const columnsPerBeat = timeSignature.denominator === 8 ? 6 : 4;

  const pitches = useMemo(() => {
    const list: number[] = [];
    for (let p = MAX_PITCH; p >= MIN_PITCH; p -= 1) list.push(p);
    return list;
  }, []);

  // 列インデックス → その列のTickで鳴っているChordDefinition（無ければundefined）。
  // 「小節番号インデックス参照」ではなくgetChordAtTickで特定するため、
  // 1小節1コードに限らず動きあり（2拍チェンジ）・シンコペーションにも対応する。
  const columnChords = useMemo(() => {
    return Array.from({ length: columnCount }, (_, columnIndex) => {
      const startTick = columnIndex * CELL_TICKS;
      return getChordAtTick(chordEvents, startTick)?.chord;
    });
  }, [columnCount, chordEvents]);

  // 当たり音判定の2層構造（フェーズC）: セクション全体のコード進行からキーを推定し、
  // セカンダリードミナント・借用和音も踏まえた機能別スケールで色分けする。
  const keyContext = useMemo(() => {
    if (chordEvents.length === 0) return undefined;
    const progression = chordEventsToProgression(chordEvents);
    const { pitchClass, isMinor } = detectKeyFromProgression(progression);
    return { keyPitchClass: pitchClass, isMinor };
  }, [chordEvents]);

  const gridWidthPx = columnCount * CELL_WIDTH_PX;
  const gridHeightPx = pitches.length * CELL_HEIGHT_PX;

  const handleCellClick = (pitch: number, columnIndex: number) => {
    const clickedTick = columnIndex * CELL_TICKS;
    // 既存ノートの削除なのか新規配置なのかで試聴の有無を変える（配置時のみ音を鳴らす）。
    const hasNoteHere = melodyNotes.some(
      (n) => n.pitch === pitch && clickedTick >= n.startTick && clickedTick < n.startTick + n.durationTicks,
    );
    toggleMelodyNote(pitch, clickedTick, selectedDurationTicks);
    if (!hasNoteHere) {
      void previewNote(pitch);
    }
  };

  const playheadLeftPct =
    isPlaying && totalTicks > 0 ? Math.min(100, (currentPlayheadTick / totalTicks) * 100) : null;

  if (columnCount === 0) {
    return <p className="p-4 text-sm text-slate-500">小節数が不正なため表示できません。</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {chordEvents.length === 0 && (
        <p className="rounded-lg border border-surface-700 bg-surface-900 px-3 py-2 text-xs text-slate-400">
          コード進行が無いため、当たり音の色分けは表示されません。フレーズのメモ書きとして自由にメロディだけ打ち込めます。
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-surface-700 bg-surface-900 px-3 py-2 text-xs">
        <span className="font-semibold text-slate-300">音符の長さ:</span>
        {DURATION_OPTIONS.map((option) => {
          const isSelected = selectedDurationTicks === option.ticks;
          return (
            <button
              key={option.label}
              type="button"
              onClick={() => setSelectedDurationTicks(option.ticks)}
              className={`rounded-full px-2.5 py-1 font-semibold transition ${
                isSelected
                  ? 'bg-cyan-accent text-surface-950'
                  : 'bg-surface-800 text-slate-300 hover:bg-surface-700'
              }`}
            >
              {option.label}
            </button>
          );
        })}
        <span className="text-slate-500">クリックでこの長さのノートを配置／既存ノートはクリックで削除</span>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-surface-700 bg-surface-900 px-3 py-2 text-xs">
        <span className="font-semibold text-slate-300">凡例:</span>
        <LegendItem colorClass="bg-emerald-600/70" label="緑＝鉄板の当たり音（コードトーン）" />
        <LegendItem colorClass="bg-sky-600/70" label="青＝おしゃれな音（テンション）" />
        <LegendItem colorClass="bg-rose-700/60" label="赤＝避けるべき音（アボイド）" />
        <LegendItem colorClass="bg-slate-700/60" label="グレー＝スケール外" />
        <span className="ml-auto flex items-center gap-3 text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-0.5 bg-slate-400" />
            小節線
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-px bg-surface-500" />
            拍線
          </span>
        </span>
      </div>

      <div className="overflow-x-auto rounded-lg border border-surface-700 bg-surface-900">
        <div className="flex" style={{ width: LABEL_WIDTH_PX + gridWidthPx }}>
          {/* 左端固定の音名ラベル列 */}
          <div
            className="sticky left-0 z-20 shrink-0 border-r border-surface-700 bg-surface-900"
            style={{ width: LABEL_WIDTH_PX }}
          >
            {pitches.map((pitch) => (
              <div
                key={pitch}
                className="flex items-center justify-end border-b border-surface-800 pr-1.5 font-mono text-[10px] text-slate-500"
                style={{ height: CELL_HEIGHT_PX }}
              >
                {midiPitchToNoteName(pitch)}
              </div>
            ))}
          </div>

          {/* グリッド本体 + オーバーレイ（メロディノート・再生ヘッド） */}
          <div className="relative shrink-0" style={{ width: gridWidthPx, height: gridHeightPx }}>
            {pitches.map((pitch, rowIndex) => (
              <div
                key={pitch}
                className="absolute left-0 flex"
                style={{ top: rowIndex * CELL_HEIGHT_PX, height: CELL_HEIGHT_PX, width: gridWidthPx }}
              >
                {columnChords.map((chord, columnIndex) => {
                  const role: NoteRole = chord ? classifyNoteForChordInKey(chord, pitch, keyContext) : 'out-of-scale';
                  const isMeasureStart = columnIndex % columnsPerMeasure === 0;
                  const isBeatStart = columnIndex % columnsPerBeat === 0;
                  const borderClass = isMeasureStart
                    ? 'border-l-2 border-l-slate-400'
                    : isBeatStart
                      ? 'border-l border-l-surface-500'
                      : '';
                  return (
                    <button
                      key={columnIndex}
                      type="button"
                      onClick={() => handleCellClick(pitch, columnIndex)}
                      className={`border-b border-r border-surface-800/60 transition hover:brightness-125 ${ROLE_BG_CLASS[role]} ${borderClass}`}
                      style={{ width: CELL_WIDTH_PX, height: CELL_HEIGHT_PX }}
                      aria-label={`${midiPitchToNoteName(pitch)} / ${columnIndex + 1}コマ目`}
                    />
                  );
                })}
              </div>
            ))}

            {/* メロディノートのオーバーレイ（クリックは背後のセルに通す） */}
            {melodyNotes.map((note) => {
              if (note.pitch < MIN_PITCH || note.pitch > MAX_PITCH) return null;
              const rowIndex = MAX_PITCH - note.pitch;
              const leftPct = (note.startTick / totalTicks) * 100;
              const widthPct = Math.max((note.durationTicks / totalTicks) * 100, 0.4);
              return (
                <div
                  key={`${note.pitch}-${note.startTick}`}
                  className="pointer-events-none absolute rounded-sm bg-cyan-100 shadow shadow-cyan-400/50"
                  style={{
                    top: rowIndex * CELL_HEIGHT_PX + 2,
                    left: `${leftPct}%`,
                    width: `${widthPct}%`,
                    height: CELL_HEIGHT_PX - 4,
                  }}
                />
              );
            })}

            {/* 再生ヘッド */}
            {playheadLeftPct !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 w-[2px] bg-cyan-accent"
                style={{ left: `${playheadLeftPct}%`, height: gridHeightPx }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LegendItem({ colorClass, label }: { colorClass: string; label: string }) {
  return (
    <span className="flex items-center gap-1 text-slate-400">
      <span className={`inline-block h-3 w-3 rounded ${colorClass}`} />
      {label}
    </span>
  );
}
