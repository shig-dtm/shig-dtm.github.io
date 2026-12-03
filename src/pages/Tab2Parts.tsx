// ============================================================================
// Tab2Parts.tsx
// パート・フレーズ: 「当たり音カンペ」でメロディを調整する（既存機能）。
// ドラム＆フィルイン生成・対旋律＆ベースライン生成はPhase Bで追加予定。
// ============================================================================

import { ExternalLink, Trash2 } from 'lucide-react';
import { guideHref } from '@/data/guideLinks';
import { useProject } from '@/contexts/ProjectContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import ChordTimeline from '@/components/step2/ChordTimeline';
import PianoRollGrid from '@/components/step2/PianoRollGrid';
import DrumGeneratorPanel from '@/components/step2/DrumGeneratorPanel';

export default function Tab2Parts() {
  const {
    hasGenerated,
    setActiveTab,
    chordEvents,
    melodyNotes,
    toggleMelodyNote,
    timeSignature,
    currentSection,
    generateCounterMelody,
    clearCounterMelody,
    generateBassLine,
    clearBassLine,
    counterMelodyNotes,
    bassNotes,
    generateFromMood,
  } = useProject();
  const { previewNote, isPlaying, currentPlayheadTick } = usePlayback();

  return (
    <div className="flex flex-col gap-4 p-3 sm:p-4">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-slate-100">
          {hasGenerated ? '当たり音カンペでフレーズ調整' : 'メロディだけ自由にメモする'}
        </h2>
        <p className="text-xs text-slate-500">
          {hasGenerated
            ? 'ピアノロールのセルは今のコードに対する「当たり音」で色分けされています。緑のセルを中心にクリックしてメロディを置いてみましょう。クリックしたセルの音がその場で試聴されます。'
            : 'コード進行を作っていなくても、ふと思いついたフレーズをここにメモ書きできます。コード進行が欲しくなったら「構成・土台」タブでいつでも後から生成できます。'}
        </p>
        {!hasGenerated && (
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('construction')}
              className="text-xs font-semibold text-cyan-accent hover:underline"
            >
              「構成・土台」タブでコード進行を作る →
            </button>
            <button
              type="button"
              onClick={generateFromMood}
              className="rounded-lg border border-cyan-accent/50 bg-cyan-accent/10 px-3 py-1.5 text-xs font-semibold text-cyan-accent hover:bg-cyan-accent/20"
            >
              このセクションにワンクリックで進行を生成
            </button>
          </div>
        )}
      </div>

      <ChordTimeline
        chordEvents={chordEvents}
        isPlaying={isPlaying}
        currentPlayheadTick={currentPlayheadTick}
        timeSignature={timeSignature}
        measureCount={currentSection.measureCount}
      />

      <PianoRollGrid
        chordEvents={chordEvents}
        melodyNotes={melodyNotes}
        toggleMelodyNote={toggleMelodyNote}
        previewNote={previewNote}
        isPlaying={isPlaying}
        currentPlayheadTick={currentPlayheadTick}
        timeSignature={timeSignature}
        measureCount={currentSection.measureCount}
      />

      <DrumGeneratorPanel />

      {hasGenerated ? (
        <section className="rounded-xl border border-surface-700 bg-surface-900 p-3">
          <h3 className="mb-1 text-sm font-bold text-slate-100">対旋律＆動くベースライン生成</h3>
          <p className="mb-3 text-[11px] text-slate-500">
            対旋律はメロディの休符（空き拍）を自動検出し、コードトーン＋経過音でつなぎます。ベースラインはルート弾きに加え、次のコードへ向かうパッシングトーンで動きを出します。
            {/* ベースラインの組み立て方を解説した作曲ガイド記事への控えめな導線 */}
            <a
              href={guideHref('guide/bassline/')}
              target="_blank"
              rel="noopener"
              className="ml-1 inline-flex items-center gap-0.5 font-semibold text-cyan-accent hover:underline"
            >
              ベースラインの作り方を読む
              <ExternalLink size={11} />
            </a>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={generateCounterMelody}
              disabled={melodyNotes.length === 0}
              className="rounded-lg border border-surface-700 bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {counterMelodyNotes.length > 0 ? '対旋律を再生成' : '対旋律を生成'}
            </button>
            {counterMelodyNotes.length > 0 && (
              <button
                type="button"
                onClick={clearCounterMelody}
                aria-label="対旋律を削除"
                title="対旋律を削除"
                className="flex items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={generateBassLine}
              className="rounded-lg border border-surface-700 bg-surface-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
            >
              {bassNotes.length > 0 ? 'ベースラインを再生成' : 'ベースラインを生成'}
            </button>
            {bassNotes.length > 0 && (
              <button
                type="button"
                onClick={clearBassLine}
                aria-label="ベースラインを削除"
                title="ベースラインを削除"
                className="flex items-center justify-center rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
          {melodyNotes.length === 0 && (
            <p className="mt-2 text-[11px] text-slate-500">
              対旋律の生成には、上のピアノロールでメロディを少し打ち込んでおく必要があります（休符を検出して埋めるため）。
            </p>
          )}
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-surface-700 bg-surface-900/50 p-3 text-[11px] text-slate-500">
          対旋律・ベースラインの自動生成はコード進行を基に作られるため、「構成・土台」タブでコード進行を作成すると使えるようになります。
        </p>
      )}

      <footer className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
        <button
          type="button"
          onClick={() => setActiveTab('construction')}
          className="rounded-lg border border-surface-700 bg-surface-800 px-5 py-2.5 text-sm font-semibold text-slate-200 hover:bg-surface-700"
        >
          構成・土台タブへ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('daw')}
          className="rounded-lg bg-cyan-accent px-5 py-2.5 text-sm font-semibold text-surface-950"
        >
          DAW連携・用語辞典タブへ
        </button>
      </footer>
    </div>
  );
}
