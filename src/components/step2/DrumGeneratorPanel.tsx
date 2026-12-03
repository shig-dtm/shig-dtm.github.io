import { useState } from 'react';
import { Drum, ExternalLink, Trash2 } from 'lucide-react';
import { DRUM_PATTERNS, type DrumPatternId } from '@/lib/theory';
import { guideHref } from '@/data/guideLinks';
import { useProject } from '@/contexts/ProjectContext';

/**
 * ドラム＆フィルインジェネレーター（Phase B）。
 */
export default function DrumGeneratorPanel() {
  const { generateDrums, clearDrums, drumNotes } = useProject();
  const [selectedPattern, setSelectedPattern] = useState<DrumPatternId>('8beat');
  const [withFillIn, setWithFillIn] = useState(true);

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-3">
      <h3 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-100">
        <Drum size={15} className="text-cyan-accent" />
        ドラム＆フィルイン生成
      </h3>
      <p className="mb-2 text-[11px] text-slate-500">
        Kick=大太鼓、Snare=小太鼓、Hi-Hat=シンバル刻みに相当します。4・8小節目の末尾には自動でフィルイン（オカズ）が入ります。
        {/* 各パターンの仕組みを解説した作曲ガイド記事への控えめな導線 */}
        <a
          href={guideHref('guide/drum-patterns/')}
          target="_blank"
          rel="noopener"
          className="ml-1 inline-flex items-center gap-0.5 font-semibold text-cyan-accent hover:underline"
        >
          ドラムパターンの解説を読む
          <ExternalLink size={11} />
        </a>
      </p>

      <div className="mb-2 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
        {DRUM_PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setSelectedPattern(p.id)}
            className={`rounded-lg border p-2 text-left text-xs transition ${
              selectedPattern === p.id
                ? 'border-cyan-accent bg-cyan-accent/10'
                : 'border-surface-700 bg-surface-800 hover:bg-surface-700'
            }`}
          >
            <span className="block font-bold text-slate-100">{p.label}</span>
            <span className="block text-[10px] text-slate-500">{p.supplement}</span>
          </button>
        ))}
      </div>

      <label className="mb-2 flex items-center gap-2 text-xs text-slate-300">
        <input type="checkbox" checked={withFillIn} onChange={(e) => setWithFillIn(e.target.checked)} />
        4・8小節目末尾にフィルインを自動挿入する
      </label>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => generateDrums(selectedPattern, withFillIn)}
          className="flex-1 rounded-lg bg-cyan-accent py-2 text-sm font-bold text-surface-950"
        >
          {drumNotes.length > 0 ? 'ドラムを再生成する' : 'ドラムを生成する'}
        </button>
        {drumNotes.length > 0 && (
          <button
            type="button"
            onClick={clearDrums}
            aria-label="ドラムを削除"
            title="ドラムを削除"
            className="flex items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </section>
  );
}
