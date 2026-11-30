import { ArrowLeft } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { getSoundRecipeByMoodTagId } from '@/data';
import MidiExportSection from '@/components/step3/MidiExportSection';
import SoundRecipeSection from '@/components/step3/SoundRecipeSection';
import WebMidiPanel from '@/components/step4/WebMidiPanel';
import MyLibrarySection from '@/components/step4/MyLibrarySection';
import StructureComparisonMap from '@/components/glossary/StructureComparisonMap';

/**
 * Tab4: DAW連携・用語辞典。
 * MIDI書き出し・音作りレシピ（既存）に加え、
 * Web MIDI直接演奏・Myレシピ＆用語帳保存（Phase D）を提供する。
 */
export default function Tab4DawGlossary() {
  const { hasGenerated, moodTagId, setActiveTab } = useProject();

  const recipe = hasGenerated ? getSoundRecipeByMoodTagId(moodTagId) : undefined;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24 sm:p-6">
      <StructureComparisonMap />

      {hasGenerated ? (
        <>
          <MidiExportSection />
          <SoundRecipeSection recipe={recipe} />
        </>
      ) : (
        <div className="rounded-xl border border-surface-700 bg-surface-900 p-4 text-sm text-slate-400 sm:p-5">
          まず「構成・土台」タブでコード進行を作成すると、MIDI書き出し・音作りレシピが利用できます。
        </div>
      )}

      <WebMidiPanel />
      <MyLibrarySection />

      <div className="sticky bottom-0 -mx-4 mt-2 border-t border-surface-700 bg-surface-950/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <button
          type="button"
          onClick={() => setActiveTab('parts')}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-surface-700 bg-surface-800 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-surface-700 sm:w-auto"
        >
          <ArrowLeft size={16} />
          パート・フレーズタブへ
        </button>
      </div>
    </div>
  );
}
