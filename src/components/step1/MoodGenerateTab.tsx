import { useMemo, useState } from 'react';
import { ExternalLink, Sparkles, Sun, Wand2 } from 'lucide-react';
import { ACCOMPANIMENT_PATTERNS, MOOD_TAGS, type AccompanimentPatternId } from '@/types';
import { MOOD_GUIDE_LINKS, guideHref } from '@/data/guideLinks';
import { useProject } from '@/contexts/ProjectContext';
import { ROOT_NAMES, type HarmonicRhythmStyle, type VoicingStyle } from '@/lib/theory';
import GlossaryTermTag from '@/components/glossary/GlossaryTermTag';
import ChordTimeline from './ChordTimeline';
import NextChordSuggestionPanel from './NextChordSuggestionPanel';

// 伴奏パターンのうち、用語辞典に見出しがあるもののみGlossaryTermTagでラップする。
const PATTERN_GLOSSARY_TERM_ID: Partial<Record<AccompanimentPatternId, string>> = {
  'bridge-mute-comping': 'bridge-mute',
  'break-rhythm': 'break',
};

const KEY_PRESETS: { choice: 'random' | number; label: string }[] = [
  { choice: 'random', label: 'おまかせ' },
  { choice: 0, label: 'C・Am' },
  { choice: 10, label: 'Bb・Gm（吹奏楽定番）' },
  { choice: 3, label: 'Eb・Cm（吹奏楽定番）' },
];

const VOICING_STYLE_OPTIONS: { value: VoicingStyle; label: string }[] = [
  { value: 'straight', label: 'ストレート（3和音中心）' },
  { value: 'urban', label: '都会的（7th/9th/add9）' },
  { value: 'wide', label: 'ワイド／EDM向け' },
];

const HARMONIC_RHYTHM_OPTIONS: { value: HarmonicRhythmStyle; label: string }[] = [
  { value: 'standard', label: '標準（1小節1コード）' },
  { value: 'half-measure-change', label: '動きあり（一部2拍チェンジ）' },
  { value: 'syncopated', label: 'シンコペーション（4拍目裏食い）' },
];

export interface MoodGenerateTabProps {
  /** このタブで生成した結果を表示してよいか（親がStep1Panel単位で管理）。 */
  showResult: boolean;
  onGenerated: () => void;
}

export default function MoodGenerateTab({ showResult, onGenerated }: MoodGenerateTabProps) {
  const {
    moodTagId,
    setMoodTagId,
    accompanimentPatternId,
    setAccompanimentPatternId,
    measureCount,
    setMeasureCount,
    timeSignature,
    chordEvents,
    hasGenerated,
    generationSettings,
    setGenerationSettings,
    lockedMeasures,
    toggleMeasureLock,
    generateFromMood,
    applyFancier,
    applyBrighter,
    setActiveTab,
  } = useProject();

  const [showCustomKeyGrid, setShowCustomKeyGrid] = useState(
    () => typeof generationSettings.keyPreference === 'number' && !KEY_PRESETS.some((p) => p.choice === generationSettings.keyPreference),
  );
  const lockedMeasuresSet = useMemo(() => new Set(lockedMeasures), [lockedMeasures]);

  const handleGenerate = () => {
    generateFromMood();
    onGenerated();
  };

  const resultVisible = showResult && hasGenerated;
  const moodGuideLink = MOOD_GUIDE_LINKS[moodTagId];

  return (
    <div className="flex flex-col gap-6">
      {/* 雰囲気タグ選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">1. 曲の雰囲気を選ぶ</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {MOOD_TAGS.map((tag) => {
            const isSelected = moodTagId === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => setMoodTagId(tag.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition ${
                  isSelected
                    ? 'border-cyan-accent bg-cyan-accent/10 ring-1 ring-cyan-accent/40'
                    : 'border-surface-700 bg-surface-800 hover:bg-surface-700/60'
                }`}
              >
                <span className={`text-sm font-bold ${isSelected ? 'text-cyan-accent' : 'text-slate-100'}`}>
                  {tag.label}
                </span>
                <span className="mt-1 text-xs text-slate-400">{tag.description}</span>
              </button>
            );
          })}
        </div>
        {/* 選択中の雰囲気に解説記事（作曲ガイド）がある場合だけ、控えめなテキストリンクを出す */}
        {moodGuideLink && (
          <a
            href={guideHref(moodGuideLink.path)}
            target="_blank"
            rel="noopener"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cyan-accent hover:underline"
          >
            {moodGuideLink.label}
            <ExternalLink size={12} />
          </a>
        )}
      </section>

      {/* キー設定 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">2. キーを選ぶ</h2>
        <div className="flex flex-wrap gap-2">
          {KEY_PRESETS.map(({ choice, label }) => {
            const isSelected = generationSettings.keyPreference === choice;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setGenerationSettings({ keyPreference: choice });
                  setShowCustomKeyGrid(false);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                  isSelected
                    ? 'border-cyan-accent bg-cyan-accent/10 text-cyan-accent'
                    : 'border-surface-700 bg-surface-800 text-slate-300 hover:bg-surface-700/60'
                }`}
              >
                {label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setShowCustomKeyGrid((v) => !v)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              showCustomKeyGrid
                ? 'border-cyan-accent bg-cyan-accent/10 text-cyan-accent'
                : 'border-surface-700 bg-surface-800 text-slate-300 hover:bg-surface-700/60'
            }`}
          >
            12キー個別指定
          </button>
        </div>
        {showCustomKeyGrid && (
          <div className="mt-2 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
            {ROOT_NAMES.map((name, pitchClass) => (
              <button
                key={name}
                type="button"
                onClick={() => setGenerationSettings({ keyPreference: pitchClass })}
                className={`rounded-lg border px-1.5 py-1.5 text-xs font-bold ${
                  generationSettings.keyPreference === pitchClass
                    ? 'border-cyan-accent bg-cyan-accent/10 text-cyan-accent'
                    : 'border-surface-700 bg-surface-800 text-slate-300 hover:bg-surface-700/60'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 冒険度・響きスタイル・切り替えリズム */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">3. 冒険度・響き・リズムを選ぶ</h2>
        <div className="flex flex-col gap-3 rounded-xl border border-surface-700 bg-surface-800 p-3">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
              <span>冒険度</span>
              <span className="font-bold text-cyan-accent">{generationSettings.spiceLevel}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={10}
              value={generationSettings.spiceLevel}
              onChange={(e) => setGenerationSettings({ spiceLevel: Number(e.target.value) })}
              className="w-full accent-cyan-accent"
            />
            <div className="mt-0.5 flex justify-between text-[10px] text-slate-500">
              <span>王道</span>
              <span>おしゃれ</span>
              <span>実験的</span>
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs text-slate-400">響きスタイル</p>
            <div className="flex flex-wrap gap-1.5">
              {VOICING_STYLE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() =>
                    setGenerationSettings({ voicingStyle: generationSettings.voicingStyle === value ? null : value })
                  }
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    generationSettings.voicingStyle === value ? 'bg-cyan-accent text-surface-950' : 'bg-surface-900 text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs text-slate-400">切り替えリズム</p>
            <div className="flex flex-wrap gap-1.5">
              {HARMONIC_RHYTHM_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setGenerationSettings({ harmonicRhythm: value })}
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    generationSettings.harmonicRhythm === value ? 'bg-cyan-accent text-surface-950' : 'bg-surface-900 text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 伴奏パターン選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">4. 伴奏パターンを選ぶ</h2>
        <div className="flex flex-col gap-2">
          {ACCOMPANIMENT_PATTERNS.map((pattern) => {
            const isSelected = accompanimentPatternId === pattern.id;
            const termId = PATTERN_GLOSSARY_TERM_ID[pattern.id];
            return (
              <button
                key={pattern.id}
                type="button"
                onClick={() => setAccompanimentPatternId(pattern.id)}
                className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition ${
                  isSelected
                    ? 'border-amber-accent bg-amber-accent/10 ring-1 ring-amber-accent/40'
                    : 'border-surface-700 bg-surface-800 hover:bg-surface-700/60'
                }`}
              >
                <span className={`text-sm font-bold ${isSelected ? 'text-amber-accent' : 'text-slate-100'}`}>
                  {termId ? <GlossaryTermTag termId={termId}>{pattern.label}</GlossaryTermTag> : pattern.label}
                </span>
                <span className="mt-0.5 text-xs text-slate-400">{pattern.supplement}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 小節数選択 */}
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-200">5. 小節数を選ぶ</h2>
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
        <Wand2 size={16} />
        生成する
      </button>

      {/* 生成結果 */}
      {resultVisible && (
        <section className="flex flex-col gap-3 rounded-xl border border-surface-700 bg-surface-900 p-3">
          <h2 className="text-sm font-bold text-slate-200">生成されたコード進行</h2>
          <ChordTimeline
            chordEvents={chordEvents}
            timeSignature={timeSignature}
            measureCount={measureCount}
            lockedMeasures={lockedMeasuresSet}
            onToggleLock={toggleMeasureLock}
          />
          <p className="-mt-2 text-[11px] text-slate-500">
            鍵アイコンで小節を固定すると、「生成する」を押し直しても固定した小節のコードは変わりません。
          </p>
          <NextChordSuggestionPanel />

          <div className="mt-1 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={applyFancier}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-amber-accent/50 bg-amber-accent/10 px-3 py-2 text-xs font-semibold text-amber-accent hover:bg-amber-accent/20"
            >
              <Sparkles size={14} />
              もっとおしゃれにする（
              <GlossaryTermTag termId="tension-chord">テンション</GlossaryTermTag>
              付与）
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
