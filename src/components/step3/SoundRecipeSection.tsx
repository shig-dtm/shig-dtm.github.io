import type { ReactNode } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import type { SoundRecipe, SoundRecipeInsert } from '@/types';
import GlossaryTermTag from '@/components/glossary/GlossaryTermTag';

/**
 * 文中の特定の語（例:「インサート」「センド」「ベロシティ」）を
 * GlossaryTermTagでラップして返すヘルパー。該当語がない場合はそのまま文字列を返す。
 */
function highlightWord(text: string, word: string, termId: string): ReactNode {
  const index = text.indexOf(word);
  if (index === -1) return text;
  const before = text.slice(0, index);
  const after = text.slice(index + word.length);
  return (
    <>
      {before}
      <GlossaryTermTag termId={termId}>{word}</GlossaryTermTag>
      {after}
    </>
  );
}

/** エフェクト名から対応する用語辞典IDを推測する（該当しない場合はnull）。 */
function guessEffectTermId(effectName: string): string | null {
  if (effectName.includes('EQ')) return 'eq';
  if (effectName.includes('Compressor')) return 'compressor';
  if (effectName.includes('Chorus')) return 'chorus-effect';
  if (effectName.includes('Distortion') || effectName.includes('DaTube')) return 'saturation-distortion';
  if (effectName.includes('AutoPan')) return 'auto-pan';
  return null;
}

/** センドエフェクト1区分（"PingPongDelay"等）に対応する用語辞典IDを推測する。 */
function guessSendTermId(segment: string): string | null {
  if (segment.includes('Delay')) return 'delay';
  if (segment.includes('RoomWorks') || segment.includes('Reverb')) return 'reverb';
  return null;
}

function EffectNameLabel({ effectName }: { effectName: string }) {
  const termId = guessEffectTermId(effectName);
  if (!termId) return <>{effectName}</>;
  return <GlossaryTermTag termId={termId}>{effectName}</GlossaryTermTag>;
}

/**
 * センドエフェクト名を表示する。"PingPongDelay + RoomWorks SE" のように
 * 複数エフェクトが " + " で連結されている場合は、それぞれを個別に用語タグ化する。
 */
function SendEffectLabel({ effectName }: { effectName: string }) {
  const segments = effectName.split(' + ');
  return (
    <>
      {segments.map((segment, i) => {
        const termId = guessSendTermId(segment);
        return (
          <span key={i}>
            {i > 0 && ' + '}
            {termId ? <GlossaryTermTag termId={termId}>{segment}</GlossaryTermTag> : segment}
          </span>
        );
      })}
    </>
  );
}

function InsertStepCard({ insert }: { insert: SoundRecipeInsert }) {
  return (
    <div className="rounded-lg border border-surface-700 bg-surface-800 p-3">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-700 text-xs font-bold text-cyan-accent">
          {insert.slot}
        </span>
        <span className="font-bold text-slate-100">
          <EffectNameLabel effectName={insert.effect} />
        </span>
      </div>
      <p className="mb-1 font-mono text-xs leading-relaxed text-slate-300 sm:text-sm">{insert.settings}</p>
      <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">{insert.reason}</p>
    </div>
  );
}

export default function SoundRecipeSection({ recipe }: { recipe: SoundRecipe | undefined }) {
  if (!recipe) {
    return (
      <section className="rounded-xl border border-surface-700 bg-surface-900 p-4 sm:p-5">
        <h2 className="mb-2 flex items-center gap-2 text-base font-bold text-slate-100 sm:text-lg">
          <BookOpen size={20} className="text-cyan-accent" />
          音作りレシピ帳（Cubase / Mac Tips付き）
        </h2>
        <p className="text-sm text-slate-400">レシピが見つかりません</p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-4 sm:p-5">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-100 sm:text-lg">
        <BookOpen size={20} className="text-cyan-accent" />
        音作りレシピ帳（Cubase / Mac Tips付き）
      </h2>

      {/* 1. タイトル・対象パート */}
      <div className="mb-4 rounded-lg border border-surface-700 bg-surface-800 p-3">
        <p className="text-base font-bold text-amber-accent sm:text-lg">{recipe.title}</p>
        <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">対象パート: {recipe.targetPart}</p>
      </div>

      {/* 2. 音源セクション */}
      <div className="mb-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-cyan-accent">
          <Sparkles size={14} />
          音源
        </p>
        <div className="rounded-lg border border-surface-700 bg-surface-800 p-3 text-sm">
          <p className="mb-1 text-slate-300">
            <span className="text-slate-500">プラグイン: </span>
            {recipe.instrument.plugin}
          </p>
          <p className="mb-1">
            <span className="text-slate-500">検索キーワード: </span>
            <span className="rounded bg-surface-700 px-1.5 py-0.5 font-mono font-bold text-amber-accent">
              {recipe.instrument.searchKeyword}
            </span>
          </p>
          <p className="mb-1 text-slate-300">
            <span className="text-slate-500">プリセット例: </span>
            {recipe.instrument.presetExample}
          </p>
          <p className="text-slate-400">
            <span className="text-slate-500">コツ: </span>
            {recipe.instrument.tip}
          </p>
        </div>
      </div>

      {/* 3. インサートエフェクト */}
      <div className="mb-4">
        <p className="mb-2 text-sm font-semibold text-cyan-accent">
          {highlightWord('インサートエフェクト', 'インサート', 'insert')}
        </p>
        <div className="space-y-2">
          {recipe.inserts
            .slice()
            .sort((a, b) => a.slot - b.slot)
            .map((insert) => (
              <InsertStepCard key={insert.slot} insert={insert} />
            ))}
        </div>
      </div>

      {/* 4. センドエフェクト */}
      <div className="mb-4">
        <p className="mb-2 text-sm font-semibold text-cyan-accent">
          {highlightWord('センドエフェクト', 'センド', 'send')}
        </p>
        <div className="rounded-lg border border-surface-700 bg-surface-800 p-3">
          <p className="mb-1 font-bold text-slate-100">
            <SendEffectLabel effectName={recipe.send.effect} />
          </p>
          <p className="mb-1 font-mono text-xs leading-relaxed text-slate-300 sm:text-sm">{recipe.send.settings}</p>
          <p className="text-xs leading-relaxed text-slate-400 sm:text-sm">{recipe.send.reason}</p>
        </div>
      </div>

      {/* 5. 打ち込みのコツ */}
      <div>
        <p className="mb-2 text-sm font-semibold text-cyan-accent">打ち込みのコツ</p>
        <div className="rounded-lg border border-surface-700 bg-surface-800 p-3 text-sm leading-relaxed text-slate-300">
          {highlightWord(recipe.cubaseWorkTip, 'ベロシティ', 'velocity')}
        </div>
      </div>
    </section>
  );
}
