// ============================================================================
// FamousProgressionTab.tsx
// 有名コード進行（王道進行・小室進行・丸サ進行・カノン進行）を、
// 選んだキーでそのまま生成できるタブ。
// ============================================================================

import { useState } from 'react';
import { ExternalLink, Music2, Sparkles, Sun, Wand2 } from 'lucide-react';
import { FAMOUS_PROGRESSIONS, type FamousProgressionId } from '@/types';
import { ROOT_NAMES } from '@/lib/theory';
import { useProject } from '@/contexts/ProjectContext';
import { initialDeepLink } from '@/lib/deepLink';
import ChordTimeline from './ChordTimeline';
import NextChordSuggestionPanel from './NextChordSuggestionPanel';

export interface FamousProgressionTabProps {
  showResult: boolean;
  onGenerated: () => void;
}

export default function FamousProgressionTab({ showResult, onGenerated }: FamousProgressionTabProps) {
  const {
    measureCount,
    setMeasureCount,
    timeSignature,
    chordEvents,
    hasGenerated,
    generateFromFamousProgression,
    applyFancier,
    applyBrighter,
    setActiveTab,
  } = useProject();

  const [progressionId, setProgressionId] = useState<FamousProgressionId>(
    initialDeepLink?.kind === 'famous' ? initialDeepLink.id : 'oudou',
  );
  const [keyPitchClass, setKeyPitchClass] = useState(0); // C

  const handleGenerate = () => {
    generateFromFamousProgression(progressionId, keyPitchClass);
    onGenerated();
  };

  const resultVisible = showResult && hasGenerated;

  return (
    <div className="flex flex-col gap-6">
      {/* 進行選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">1. 有名コード進行を選ぶ</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {FAMOUS_PROGRESSIONS.map((p) => {
            const isSelected = progressionId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setProgressionId(p.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-cyan-accent bg-cyan-accent/10 ring-1 ring-cyan-accent/40'
                    : 'border-surface-700 bg-surface-800 hover:bg-surface-700/60'
                }`}
              >
                <span className={`text-sm font-bold ${isSelected ? 'text-cyan-accent' : 'text-slate-100'}`}>
                  {p.label}
                </span>
                <span className="mt-0.5 font-mono text-[11px] text-slate-400">{p.romanNumerals}</span>
                <span className="mt-1 text-xs text-slate-400">{p.description}</span>
              </button>
            );
          })}
        </div>
        {/* 選択中の進行の解説記事（作曲ガイド）へのリンク。記事のURLは進行IDと同じスラッグ（guide/content.ts） */}
        <a
          href={`./guide/${progressionId}/`}
          target="_blank"
          rel="noopener"
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-accent hover:underline"
        >
          {FAMOUS_PROGRESSIONS.find((p) => p.id === progressionId)?.label}の仕組みと全キーのコード表を読む
          <ExternalLink size={12} />
        </a>
      </section>

      {/* キー選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">2. キーを選ぶ</h2>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12">
          {ROOT_NAMES.map((name, pitchClass) => {
            const isSelected = keyPitchClass === pitchClass;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setKeyPitchClass(pitchClass)}
                className={`rounded-lg border px-1 py-2 text-center text-sm font-bold transition ${
                  isSelected
                    ? 'border-amber-accent bg-amber-accent/10 text-amber-accent ring-1 ring-amber-accent/40'
                    : 'border-surface-700 bg-surface-800 text-slate-300 hover:bg-surface-700/60'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </section>

      {/* 小節数選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">3. 小節数を選ぶ</h2>
        <div className="flex gap-2">
          {([4, 8] as const).map((count) => {
            const isSelected = measureCount === count;
            return (
              <button
                key={count}
                type="button"
                onClick={() => setMeasureCount(count)}
                className={`flex-1 rounded-xl border px-3 py-2 text-sm font-bold transition sm:flex-none sm:px-6 ${
                  isSelected
                    ? 'border-cyan-accent bg-cyan-accent/10 text-cyan-accent ring-1 ring-cyan-accent/40'
                    : 'border-surface-700 bg-surface-800 text-slate-300 hover:bg-surface-700/60'
                }`}
              >
                {count}小節
              </button>
            );
          })}
        </div>
      </section>

      {/* 生成ボタン */}
      <button
        type="button"
        onClick={handleGenerate}
        className="flex items-center justify-center gap-2 rounded-xl bg-cyan-accent py-3 text-sm font-bold text-surface-950 transition hover:brightness-110 active:brightness-95"
      >
        <Music2 size={16} />
        生成する
      </button>

      {/* 生成結果 */}
      {resultVisible && (
        <section className="flex flex-col gap-3 rounded-xl border border-surface-700 bg-surface-900 p-3">
          <h2 className="text-sm font-bold text-slate-200">生成されたコード進行</h2>
          <ChordTimeline chordEvents={chordEvents} timeSignature={timeSignature} measureCount={measureCount} />
          <NextChordSuggestionPanel />

          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={applyFancier}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-accent/50 bg-amber-accent/10 px-3 py-2 text-xs font-semibold text-amber-accent hover:bg-amber-accent/20"
            >
              <Sparkles size={14} />
              もっとおしゃれにする
            </button>
            <button
              type="button"
              onClick={applyBrighter}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-cyan-accent/50 bg-cyan-accent/10 px-3 py-2 text-xs font-semibold text-cyan-accent hover:bg-cyan-accent/20"
            >
              <Sun size={14} />
              明るくする
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('parts')}
            className="mt-2 rounded-lg bg-slate-100 py-2.5 text-sm font-bold text-surface-950 hover:bg-white"
          >
            「パート・フレーズ」タブへ進む
          </button>
        </section>
      )}
    </div>
  );
}
