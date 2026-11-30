import { useState } from 'react';
import { ListMusic } from 'lucide-react';
import { SONG_STRUCTURE_PRESETS, type SongStructurePresetId } from '@/types';
import { useProject } from '@/contexts/ProjectContext';

export interface SongStructureTabProps {
  showResult: boolean;
  onGenerated: () => void;
}

/**
 * 1曲まるごと構成ジェネレーター。
 * プリセットを選んで生成すると、複数セクション（Intro/A/B/サビ/Outro等）が
 * 一括で作られ、画面上部のセクションストリップから編集対象を選べるようになる。
 */
export default function SongStructureTab({ showResult, onGenerated }: SongStructureTabProps) {
  const { sections, generateSongStructure } = useProject();
  const [selectedPreset, setSelectedPreset] = useState<SongStructurePresetId>('anison_standard');

  const handleGenerate = () => {
    generateSongStructure(selectedPreset);
    onGenerated();
  };

  const resultVisible = showResult && sections.length > 1;

  return (
    <div className="flex flex-col gap-6">
      <section>
        <h2 className="mb-2 text-sm font-bold text-slate-300">プリセットを選ぶ</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {SONG_STRUCTURE_PRESETS.map((preset) => {
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setSelectedPreset(preset.id)}
                className={`flex flex-col gap-1 rounded-xl border-2 p-3 text-left transition ${
                  isSelected
                    ? 'border-cyan-accent bg-cyan-accent/10'
                    : 'border-surface-700 bg-surface-900 hover:bg-surface-800'
                }`}
              >
                <span className="text-sm font-bold text-slate-100">{preset.label}</span>
                <span className="text-xs text-slate-500">{preset.description}</span>
              </button>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-slate-500">
        現在選択中の雰囲気タグ・BPM・拍子・伴奏パターン（ヘッダーおよび「雰囲気から自動生成」タブでの設定）がベースとして使われます。サビには自動で「もっとおしゃれにする」相当の彩りが加わります。
      </p>

      <button
        type="button"
        onClick={handleGenerate}
        className="flex items-center justify-center gap-2 rounded-xl bg-cyan-accent py-3 text-center font-bold text-surface-950 hover:bg-cyan-300"
      >
        <ListMusic size={16} />
        この構成で1曲まるごと生成する
      </button>

      {resultVisible && (
        <section className="flex flex-col gap-2 rounded-xl border border-surface-700 bg-surface-900 p-3">
          <h2 className="text-sm font-bold text-slate-200">生成されたセクション構成（{sections.length}セクション）</h2>
          <div className="flex flex-wrap gap-2">
            {sections.map((section) => (
              <div
                key={section.id}
                className="flex min-w-[80px] flex-col items-center rounded-lg border border-surface-700 bg-surface-800 px-3 py-2"
              >
                <span className="text-sm font-bold text-cyan-accent">{section.label}</span>
                <span className="text-[10px] text-slate-500">{section.measureCount}小節</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">
            画面上部のセクション一覧から各セクションを選び、「パート・フレーズ」タブでメロディを調整できます。「DAW連携・用語辞典」タブで書き出すMIDIには、各セクションの開始位置にマーカー（Intro / Aメロ 等）が自動で埋め込まれます。
          </p>
        </section>
      )}
    </div>
  );
}
