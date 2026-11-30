// ============================================================================
// StructureComparisonMap.tsx（pronpt03.md セクション3.1）
// 「バンド構成 vs EDM構成」インタラクティブ比較マップ。
// 上段にバンド・ポップス王道構成、下段にEDM王道構成をエネルギー（盛り上がり）の
// 高さ・色分けで視覚化し、各ブロックをクリックすると対応する用語の解説カードへ
// 直接ジャンプ（用語辞典モーダルを開いて展開表示）できるようにする。
//
// 参照している用語IDは src/data/glossary/songStructureTerms.ts で定義されている。
// そちらのIDを変更した場合は、下の BAND_ROW / EDM_ROW もあわせて更新すること。
// ============================================================================

import { useGlossary } from '@/contexts/GlossaryContext';

interface StructureBlock {
  /** 表示ラベル（同じ用語が複数回登場する場合は連番を付ける。例: "Drop 1", "Drop 2"）。 */
  label: string;
  /** src/data/glossary/songStructureTerms.ts で定義された用語ID。 */
  termId: string;
  /** 0〜100のエネルギー（盛り上がり）レベル。ブロックの高さ・色の濃さに反映する。 */
  energy: number;
}

const BAND_ROW: StructureBlock[] = [
  { label: 'Intro', termId: 'band-intro', energy: 30 },
  { label: 'Aメロ', termId: 'band-a-melo', energy: 40 },
  { label: 'Bメロ', termId: 'band-b-melo', energy: 55 },
  { label: 'サビ', termId: 'band-sabi', energy: 95 },
  { label: '間奏', termId: 'band-interlude', energy: 50 },
  { label: '落ちサビ', termId: 'band-ochi-sabi', energy: 35 },
  { label: 'ラスサビ', termId: 'band-ras-sabi', energy: 100 },
  { label: 'Outro', termId: 'band-fadeout', energy: 20 },
];

const EDM_ROW: StructureBlock[] = [
  { label: 'Intro', termId: 'edm-dj-intro', energy: 20 },
  { label: 'Breakdown', termId: 'edm-breakdown', energy: 35 },
  { label: 'Build-up', termId: 'edm-buildup', energy: 70 },
  { label: 'Drop 1', termId: 'edm-drop', energy: 100 },
  { label: 'Breakdown', termId: 'edm-breakdown', energy: 35 },
  { label: 'Build-up 2', termId: 'edm-buildup', energy: 70 },
  { label: 'Drop 2', termId: 'edm-drop', energy: 100 },
  { label: 'Outro', termId: 'edm-dj-outro', energy: 15 },
];

/** ユーザーの主要制作ジャンルであるKawaii Future Bass向けの構成行。 */
const KAWAII_FUTURE_BASS_ROW: StructureBlock[] = [
  { label: 'Intro', termId: 'edm-dj-intro', energy: 20 },
  { label: 'Verse', termId: 'band-a-melo', energy: 40 },
  { label: 'Build-up', termId: 'kfb-filter-buildup', energy: 65 },
  { label: 'Drop', termId: 'edm-drop', energy: 95 },
  { label: '映えブレイク', termId: 'kfb-melodic-breakdown', energy: 30 },
  { label: 'Build-up 2', termId: 'kfb-filter-buildup', energy: 65 },
  { label: 'Drop 2', termId: 'edm-drop', energy: 95 },
  { label: 'Outro', termId: 'edm-dj-outro', energy: 15 },
];

const MIN_HEIGHT_PX = 24;
const MAX_HEIGHT_PX = 72;

function heightForEnergy(energy: number): number {
  return MIN_HEIGHT_PX + ((MAX_HEIGHT_PX - MIN_HEIGHT_PX) * energy) / 100;
}

/** エネルギーレベルに応じた背景色の濃さ（Tailwindの任意クラスは使わずstyleで直接指定）。 */
function colorForEnergy(energy: number, hue: 'cyan' | 'amber' | 'pink'): string {
  const alpha = 0.25 + (energy / 100) * 0.65;
  const rgb = hue === 'cyan' ? '34, 211, 238' : hue === 'amber' ? '245, 158, 11' : '236, 72, 153';
  return `rgba(${rgb}, ${alpha})`;
}

function StructureRow({
  rowLabel,
  blocks,
  hue,
  onBlockClick,
}: {
  rowLabel: string;
  blocks: StructureBlock[];
  hue: 'cyan' | 'amber' | 'pink';
  onBlockClick: (termId: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-14 shrink-0 text-[11px] font-semibold text-slate-400">{rowLabel}</span>
      <div className="flex flex-1 items-end gap-1 overflow-x-auto pb-1">
        {blocks.map((block, index) => (
          <button
            key={`${block.termId}-${index}`}
            type="button"
            onClick={() => onBlockClick(block.termId)}
            className="flex min-w-[56px] flex-1 flex-col items-center justify-end gap-1 rounded-md border border-surface-700 px-1 pb-1 pt-2 text-center transition hover:brightness-125"
            style={{ height: MAX_HEIGHT_PX + 18 }}
            title={`${block.label}の解説を見る`}
          >
            <span
              className="w-full rounded-sm"
              style={{ height: heightForEnergy(block.energy), backgroundColor: colorForEnergy(block.energy, hue) }}
            />
            <span className="text-[10px] font-semibold leading-tight text-slate-200">{block.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function StructureComparisonMap() {
  const { openDictionaryForTerm } = useGlossary();

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-4">
      <h3 className="mb-1 text-sm font-bold text-slate-100">バンド構成 vs EDM構成 vs Kawaii Future Bass構成 比較マップ</h3>
      <p className="mb-3 text-[11px] text-slate-500">
        ブロックの高さ・濃さは盛り上がり（エネルギー）の目安。クリックするとその用語の解説（吹奏楽アナロジー付き）が辞典で開きます。
      </p>
      <div className="flex flex-col gap-3">
        <StructureRow rowLabel="バンド" blocks={BAND_ROW} hue="amber" onBlockClick={openDictionaryForTerm} />
        <StructureRow rowLabel="EDM" blocks={EDM_ROW} hue="cyan" onBlockClick={openDictionaryForTerm} />
        <StructureRow
          rowLabel="Kawaii FB"
          blocks={KAWAII_FUTURE_BASS_ROW}
          hue="pink"
          onBlockClick={openDictionaryForTerm}
        />
      </div>
    </section>
  );
}
