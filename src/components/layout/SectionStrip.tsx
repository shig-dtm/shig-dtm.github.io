import { useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Plus, Trash2 } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { ROLE_BASE_LABEL } from '@/lib/song';
import type { SectionRole } from '@/types';

const ROLE_OPTIONS: SectionRole[] = ['Intro', 'A', 'B', 'Chorus', 'Outro', 'Verse', 'Breakdown', 'BuildUp', 'Drop'];

/**
 * セクション切替バー。1曲構成ジェネレーターで生成した複数セクションの切替に加え、
 * フェーズB: 手動でのセクション追加・複製・並び替え・削除にも対応する。
 * セクションが1つだけの場合も、「＋セクション追加」から手動で複数セクション構成を
 * 組み立てられるよう常に表示する。
 */
export default function SectionStrip() {
  const { sections, currentSectionId, selectSection, addSection, duplicateSection, moveSection, deleteSection } =
    useProject();
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [newRole, setNewRole] = useState<SectionRole>('A');
  const [newMeasureCount, setNewMeasureCount] = useState<4 | 8>(4);
  const [addAsEmpty, setAddAsEmpty] = useState(false);

  const currentIndex = sections.findIndex((s) => s.id === currentSectionId);

  const handleAdd = () => {
    addSection(newRole, newMeasureCount, addAsEmpty);
    setIsAddingSection(false);
  };

  return (
    <div className="flex flex-col gap-1.5 border-b border-surface-700 bg-surface-900/60 px-3 py-2">
      <div className="flex items-center gap-1.5 overflow-x-auto">
        <span className="shrink-0 text-xs text-slate-500">セクション:</span>
        {sections.map((section, index) => {
          const isActive = section.id === currentSectionId;
          return (
            <div
              key={section.id}
              className={`flex shrink-0 items-center gap-0.5 rounded-full ${isActive ? 'bg-cyan-accent/10' : ''}`}
            >
              <button
                type="button"
                onClick={() => selectSection(section.id)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                  isActive ? 'bg-cyan-accent text-surface-950' : 'bg-surface-800 text-slate-300 hover:bg-surface-700'
                }`}
              >
                {section.label}
                <span className="ml-1 opacity-60">（{section.measureCount}小節）</span>
              </button>
              {isActive && (
                <>
                  <button
                    type="button"
                    onClick={() => moveSection(section.id, 'left')}
                    disabled={index === 0}
                    aria-label="左へ移動"
                    title="左へ移動"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSection(section.id, 'right')}
                    disabled={index === sections.length - 1}
                    aria-label="右へ移動"
                    title="右へ移動"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronRight size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateSection(section.id)}
                    aria-label="複製"
                    title="このセクションを複製"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800"
                  >
                    <Copy size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSection(section.id)}
                    disabled={sections.length <= 1}
                    aria-label="削除"
                    title={sections.length <= 1 ? '最後の1セクションは削除できません' : 'このセクションを削除'}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-rose-400 hover:bg-rose-900/30 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Trash2 size={12} />
                  </button>
                </>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => setIsAddingSection((v) => !v)}
          className="flex shrink-0 items-center gap-1 rounded-full border border-dashed border-surface-600 px-2.5 py-1 text-xs font-semibold text-slate-400 hover:border-cyan-accent hover:text-cyan-accent"
        >
          <Plus size={12} />
          セクション追加
        </button>
      </div>

      {isAddingSection && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-800 p-2">
          <select
            value={newRole}
            onChange={(e) => setNewRole(e.target.value as SectionRole)}
            className="h-8 rounded-lg border border-surface-700 bg-surface-900 px-2 text-xs text-slate-100"
          >
            {ROLE_OPTIONS.map((role) => (
              <option key={role} value={role}>
                {ROLE_BASE_LABEL[role]}
              </option>
            ))}
          </select>
          <div className="flex gap-1">
            {([4, 8] as const).map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setNewMeasureCount(count)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  newMeasureCount === count ? 'bg-cyan-accent text-surface-950' : 'bg-surface-900 text-slate-400'
                }`}
              >
                {count}小節
              </button>
            ))}
          </div>
          <label className="flex items-center gap-1.5 text-xs text-slate-400">
            <input
              type="checkbox"
              checked={addAsEmpty}
              onChange={(e) => setAddAsEmpty(e.target.checked)}
              className="accent-cyan-accent"
            />
            空のまま追加する（手動でコードを入力）
          </label>
          <button
            type="button"
            onClick={handleAdd}
            className="rounded-lg bg-cyan-accent px-3 py-1.5 text-xs font-bold text-surface-950 hover:brightness-110"
          >
            末尾へ追加
          </button>
        </div>
      )}

      {currentIndex >= 0 && sections.length > 1 && (
        <p className="text-[10px] text-slate-500">
          {currentIndex + 1} / {sections.length} セクション目を編集中
        </p>
      )}
    </div>
  );
}
