import { useMemo, useState } from 'react';
import { Gauge, Mic2 } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import {
  INSTRUMENT_PROFILES,
  analyzeNotesAgainstInstrument,
  detectLowRegisterOverlaps,
  type InstrumentProfileId,
} from '@/lib/analysis';

/**
 * Tab3: バランス診断。
 * 音域かぶり（周波数衝突）チェッカー・吹奏楽楽器/声域シミュレーター。
 */
export default function Tab3Balance() {
  const { hasGenerated, currentSection, timeSignature, raiseAccompanimentOctave, melodyNotes } = useProject();

  const [selectedInstrument, setSelectedInstrument] = useState<InstrumentProfileId>('flute');

  const overlapWarnings = useMemo(() => {
    if (!hasGenerated) return [];
    return detectLowRegisterOverlaps(currentSection.tracks, timeSignature);
  }, [hasGenerated, currentSection.tracks, timeSignature]);

  const instrumentProfile = INSTRUMENT_PROFILES.find((p) => p.id === selectedInstrument)!;
  const rangeIssues = useMemo(() => {
    if (melodyNotes.length === 0) return [];
    return analyzeNotesAgainstInstrument(melodyNotes, instrumentProfile);
  }, [melodyNotes, instrumentProfile]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-10 sm:p-6">
      <div className="space-y-1">
        <h2 className="flex items-center gap-1.5 text-base font-bold text-slate-100">
          <Gauge size={18} className="text-cyan-accent" />
          バランス診断
        </h2>
        <p className="text-xs text-slate-500">音域のかぶりや楽器的な無理、曲全体の雰囲気を客観的にチェックします。</p>
      </div>

      {/* --- 音域かぶりチェッカー --- */}
      <section className="rounded-xl border border-surface-700 bg-surface-900 p-4">
        <h3 className="mb-2 text-sm font-bold text-slate-100">音域かぶり（周波数衝突）チェッカー</h3>
        {!hasGenerated ? (
          <p className="text-xs text-slate-500">「構成・土台」タブでコード進行を作成すると診断できます。</p>
        ) : overlapWarnings.length === 0 ? (
          <p className="text-xs text-emerald-400">低音域でのコード伴奏とベースの重なりは見つかりませんでした。</p>
        ) : (
          <div className="space-y-2">
            {overlapWarnings.map((w, i) => (
              <p key={i} className="rounded-lg bg-amber-accent/10 p-2.5 text-xs text-amber-accent">
                {w.description}
              </p>
            ))}
            <button
              type="button"
              onClick={raiseAccompanimentOctave}
              className="rounded-lg border border-surface-700 bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
            >
              コード伴奏を1オクターブ上げる
            </button>
          </div>
        )}
      </section>

      {/* --- 楽器・声域シミュレーター --- */}
      <section className="rounded-xl border border-surface-700 bg-surface-900 p-4">
        <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-100">
          <Mic2 size={15} className="text-cyan-accent" />
          吹奏楽楽器・声域シミュレーター
        </h3>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {INSTRUMENT_PROFILES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedInstrument(p.id)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                selectedInstrument === p.id ? 'bg-cyan-accent text-surface-950' : 'bg-surface-800 text-slate-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
        {melodyNotes.length === 0 ? (
          <p className="text-xs text-slate-500">
            「パート・フレーズ」タブでメロディを打ち込むと、この楽器・声域に対して演奏可能か診断できます。
          </p>
        ) : rangeIssues.length === 0 ? (
          <p className="text-xs text-emerald-400">
            {instrumentProfile.label}の実用音域（MIDI {instrumentProfile.minMidi}〜{instrumentProfile.maxMidi}
            ）に収まっており、大きな跳躍進行もありません。
          </p>
        ) : (
          <ul className="space-y-1.5 text-xs text-amber-accent">
            {rangeIssues.map((issue, i) => (
              <li key={i} className="rounded-lg bg-amber-accent/10 p-2">
                {issue.description}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
