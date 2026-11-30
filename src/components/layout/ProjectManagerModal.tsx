import { useRef, useState } from 'react';
import { Download, FilePlus2, FolderOpen, Trash2, Upload, X } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';

export interface ProjectManagerModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ProjectManagerModal({ open, onClose }: ProjectManagerModalProps) {
  const {
    projectId,
    title,
    setTitle,
    newProject,
    listProjects,
    switchProject,
    deleteProjectById,
    exportProject,
    importProjectFile,
  } = useProject();
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const projects = listProjects();

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImportError(null);
    try {
      await importProjectFile(file);
      onClose();
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'インポートに失敗しました。');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-surface-900 p-4 pb-safe-bottom shadow-xl sm:rounded-2xl sm:pb-4"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
            <FolderOpen size={16} className="text-cyan-accent" />
            プロジェクト管理
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 flex flex-col gap-1.5">
          <label className="text-xs text-slate-400">現在のプロジェクト名</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-9 rounded-lg border border-surface-700 bg-surface-800 px-3 text-sm text-slate-100 focus:border-cyan-accent focus:outline-none"
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              newProject();
              onClose();
            }}
            className="flex items-center gap-1.5 rounded-lg border border-surface-700 bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
          >
            <FilePlus2 size={14} />
            新規プロジェクト
          </button>
          <button
            type="button"
            onClick={exportProject}
            className="flex items-center gap-1.5 rounded-lg border border-surface-700 bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
          >
            <Download size={14} />
            JSONエクスポート
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-surface-700 bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
          >
            <Upload size={14} />
            JSONインポート
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleImportFile(e.target.files?.[0])}
          />
        </div>

        {importError && <p className="mb-3 text-xs text-rose-400">{importError}</p>}

        <h3 className="mb-2 text-xs font-bold text-slate-300">保存済みプロジェクト一覧</h3>
        <div className="flex flex-col gap-1.5">
          {projects.length === 0 ? (
            <p className="text-xs text-slate-500">まだ保存されたプロジェクトはありません。</p>
          ) : (
            projects.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                  p.id === projectId
                    ? 'border-cyan-accent bg-cyan-accent/10'
                    : 'border-surface-700 bg-surface-800'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    switchProject(p.id);
                    onClose();
                  }}
                  className="flex-1 truncate text-left text-xs font-semibold text-slate-100"
                >
                  {p.title || '（無題）'}
                  <span className="ml-2 font-normal text-slate-500">
                    {new Date(p.updatedAt).toLocaleString('ja-JP', {
                      month: 'numeric',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`「${p.title || '（無題）'}」を削除しますか？この操作は取り消せません。`)) {
                      deleteProjectById(p.id);
                    }
                  }}
                  aria-label="削除"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-rose-400 hover:bg-rose-900/30"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
