import { useState } from 'react';
import { Plus, Wand } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import type { NextChordCandidate } from '@/lib/theory';

const CATEGORY_STYLE: Record<NextChordCandidate['category'], string> = {
  王道: 'border-cyan-accent/50 text-cyan-accent',
  切ない: 'border-amber-accent/50 text-amber-accent',
  '劇的・転調': 'border-rose-500/50 text-rose-400',
};

/**
 * 現在のコード進行の末尾に続く候補を提示し、クリックで試聴・追加できるパネル。
 * 構成・土台タブ内（雰囲気生成／有名進行から生成／1曲構成）のどこからでも共通で使う。
 */
export default function NextChordSuggestionPanel() {
  const { nextChordCandidates, appendNextChord } = useProject();
  const { previewNote } = usePlayback();
  const [open, setOpen] = useState(false);

  if (nextChordCandidates.length === 0) return null;

  return (
    <div className="rounded-xl border border-surface-700 bg-surface-900 p-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-sm font-semibold text-slate-200"
      >
        <span className="flex items-center gap-1.5">
          <Wand size={15} className="text-cyan-accent" />
          次のコード提案
        </span>
        <span className="text-xs text-slate-500">{open ? '閉じる' : '候補を見る'}</span>
      </button>

      {open && (
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {nextChordCandidates.map((candidate, i) => (
            <div
              key={`${candidate.chord.chordName}-${i}`}
              className={`flex flex-col gap-1.5 rounded-lg border bg-surface-800 p-2.5 ${CATEGORY_STYLE[candidate.category]}`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-surface-900 px-2 py-0.5 text-[10px] font-semibold">
                  {candidate.category}
                </span>
                <span className="text-base font-bold">{candidate.chord.chordName}</span>
              </div>
              <p className="text-[11px] leading-snug text-slate-400">{candidate.reason}</p>
              <div className="mt-1 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => void previewNote(candidate.chord.chordToneMidis[0])}
                  className="flex-1 rounded-md border border-surface-700 py-1.5 text-xs font-semibold text-slate-300 hover:bg-surface-700"
                >
                  試聴
                </button>
                <button
                  type="button"
                  onClick={() => appendNextChord(candidate)}
                  className="flex flex-1 items-center justify-center gap-1 rounded-md bg-slate-100 py-1.5 text-xs font-bold text-surface-950 hover:bg-white"
                >
                  <Plus size={12} />
                  進行末尾に追加
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
