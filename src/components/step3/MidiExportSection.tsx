import { Download, FolderDown } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';

/**
 * Step3: MIDI書き出しセクション。
 * exportMidi()を呼び出すダウンロードボタンと、ファイル名プレビュー、
 * DAWへの取り込み手順の簡潔な案内を表示する。
 */
export default function MidiExportSection() {
  const { moodTagId, bpm, exportMidi } = useProject();
  const fileName = `music_idea_${moodTagId}_${bpm}bpm.mid`;

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-4 sm:p-5">
      <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-100 sm:text-lg">
        <FolderDown size={20} className="text-cyan-accent" />
        MIDI書き出し
      </h2>

      <button
        type="button"
        onClick={exportMidi}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-accent px-4 py-3 text-sm font-bold text-surface-950 transition hover:brightness-110 active:brightness-95 sm:text-base"
      >
        <Download size={18} />
        MIDIファイルをダウンロード
      </button>

      <div className="mt-3 rounded-lg border border-surface-700 bg-surface-800 px-3 py-2">
        <p className="text-xs text-slate-500">書き出されるファイル名</p>
        <p className="break-all font-mono text-sm text-amber-accent">{fileName}</p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-400 sm:text-sm">
        ダウンロードしたファイルは通常Finderの「ダウンロード」フォルダに保存されます。Finderでそのフォルダを開き、
        <span className="font-semibold text-slate-200">{fileName}</span>
        をお使いのDAWのプロジェクト画面へそのままドラッグ＆ドロップすれば読み込めます（Cubaseの場合はプロジェクトウィンドウへ）。
      </p>
    </section>
  );
}
