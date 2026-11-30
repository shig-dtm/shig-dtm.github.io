import { useRef, useState } from 'react';
import { BookMarked, Download, Plus, Trash2, Upload } from 'lucide-react';
import { useGlossary } from '@/contexts/GlossaryContext';
import {
  addCustomRecipe,
  deleteCustomRecipe,
  downloadPersonalLibraryAsJsonFile,
  exportPersonalLibrary,
  getCustomRecipes,
  importPersonalLibrary,
  parsePersonalLibraryFromFile,
} from '@/lib/storage/personalLibraryStorage';
import type { SoundRecipe, SoundRecipeInsert, GlossaryCategory, GlossaryTerm } from '@/types';
import SoundRecipeSection from '@/components/step3/SoundRecipeSection';

const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  'リズム・演奏',
  'ミックス・エフェクト',
  '打ち込み',
  '構成・アレンジ',
  '曲構成・展開',
  'EDMサウンド・演出',
  'バンド奏法・リズム',
  'ミックス・DAW操作',
  'Kawaii Future Bass',
];

function newId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function emptyGlossaryForm(): Omit<GlossaryTerm, 'id'> {
  return {
    term: '',
    reading: '',
    category: 'リズム・演奏',
    shortMeaning: '',
    plainExplanation: '',
    dawUsage: '',
  };
}

function emptyRecipeForm(): Omit<SoundRecipe, 'id'> {
  return {
    moodTag: '',
    title: '',
    targetPart: '',
    instrument: { plugin: 'HALion Sonic (標準音源)', searchKeyword: '', presetExample: '', tip: '' },
    inserts: [{ slot: 1, effect: '', settings: '', reason: '' }],
    send: { effect: '', settings: '', reason: '' },
    cubaseWorkTip: '',
  };
}

/**
 * Myレシピ＆カスタム用語帳（Phase D）。
 * localStorageにユーザー自身の音作りレシピ・用語辞典エントリを保存するCRUD機能と、
 * バックアップ用のJSONエクスポート／インポートを提供する。
 */
export default function MyLibrarySection() {
  const { customTerms, addCustomTerm, deleteCustomTerm } = useGlossary();
  const [customRecipes, setCustomRecipes] = useState<SoundRecipe[]>(() => getCustomRecipes());

  const [termForm, setTermForm] = useState(emptyGlossaryForm());
  const [showTermForm, setShowTermForm] = useState(false);

  const [recipeForm, setRecipeForm] = useState(emptyRecipeForm());
  const [showRecipeForm, setShowRecipeForm] = useState(false);

  const [importMessage, setImportMessage] = useState<string | null>(null);
  const overwriteInputRef = useRef<HTMLInputElement | null>(null);
  const mergeInputRef = useRef<HTMLInputElement | null>(null);

  function refreshRecipes() {
    setCustomRecipes(getCustomRecipes());
  }

  function handleAddTerm(e: React.FormEvent) {
    e.preventDefault();
    if (!termForm.term.trim() || !termForm.shortMeaning.trim()) return;
    addCustomTerm({ id: newId('custom-term'), ...termForm });
    setTermForm(emptyGlossaryForm());
    setShowTermForm(false);
  }

  function handleAddRecipe(e: React.FormEvent) {
    e.preventDefault();
    if (!recipeForm.title.trim()) return;
    addCustomRecipe({ id: newId('custom-recipe'), ...recipeForm });
    refreshRecipes();
    setRecipeForm(emptyRecipeForm());
    setShowRecipeForm(false);
  }

  function handleDeleteRecipe(id: string) {
    deleteCustomRecipe(id);
    refreshRecipes();
  }

  function updateInsert(index: number, patch: Partial<SoundRecipeInsert>) {
    setRecipeForm((prev) => ({
      ...prev,
      inserts: prev.inserts.map((ins, i) => (i === index ? { ...ins, ...patch } : ins)),
    }));
  }

  function addInsertRow() {
    setRecipeForm((prev) => ({
      ...prev,
      inserts: [...prev.inserts, { slot: prev.inserts.length + 1, effect: '', settings: '', reason: '' }],
    }));
  }

  function removeInsertRow(index: number) {
    setRecipeForm((prev) => ({
      ...prev,
      inserts: prev.inserts.filter((_, i) => i !== index).map((ins, i) => ({ ...ins, slot: i + 1 })),
    }));
  }

  function handleExport() {
    downloadPersonalLibraryAsJsonFile(exportPersonalLibrary());
  }

  async function handleImport(file: File | undefined, mode: 'merge' | 'overwrite') {
    if (!file) return;
    try {
      const bundle = await parsePersonalLibraryFromFile(file);
      importPersonalLibrary(bundle, mode);
      refreshRecipes();
      setImportMessage(
        `読み込み完了（レシピ${bundle.customRecipes.length}件・用語${bundle.customGlossaryTerms.length}件を${
          mode === 'merge' ? '統合' : '上書き'
        }しました）`,
      );
    } catch (err) {
      setImportMessage(err instanceof Error ? err.message : 'インポートに失敗しました。');
    } finally {
      if (overwriteInputRef.current) overwriteInputRef.current.value = '';
      if (mergeInputRef.current) mergeInputRef.current.value = '';
    }
  }

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-4">
      <h2 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-100">
        <BookMarked size={16} className="text-amber-accent" />
        Myレシピ＆カスタム用語帳
      </h2>
      <p className="mb-3 text-xs text-slate-500">
        自分だけの音作りレシピや用語解説を登録できます。データはこのMac内（ブラウザ）に保存され、JSONファイルでバックアップ・移行できます。
      </p>

      {/* --- カスタム用語 --- */}
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300">My用語帳（{customTerms.length}件）</h3>
          <button
            type="button"
            onClick={() => setShowTermForm((v) => !v)}
            className="flex items-center gap-1 rounded-full bg-surface-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-surface-700"
          >
            <Plus size={12} />
            追加
          </button>
        </div>

        {showTermForm && (
          <form onSubmit={handleAddTerm} className="mb-3 space-y-2 rounded-lg bg-surface-800 p-3">
            <input
              required
              placeholder="用語（例: サイドチェインコンプ）"
              value={termForm.term}
              onChange={(e) => setTermForm((f) => ({ ...f, term: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <input
              placeholder="読み仮名"
              value={termForm.reading}
              onChange={(e) => setTermForm((f) => ({ ...f, reading: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <select
              value={termForm.category}
              onChange={(e) => setTermForm((f) => ({ ...f, category: e.target.value as GlossaryCategory }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            >
              {GLOSSARY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <textarea
              required
              placeholder="一言でいうと"
              value={termForm.shortMeaning}
              onChange={(e) => setTermForm((f) => ({ ...f, shortMeaning: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <textarea
              placeholder="やさしく言うと"
              value={termForm.plainExplanation}
              onChange={(e) => setTermForm((f) => ({ ...f, plainExplanation: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <textarea
              placeholder="DAWでの操作・効果"
              value={termForm.dawUsage}
              onChange={(e) => setTermForm((f) => ({ ...f, dawUsage: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <button type="submit" className="w-full rounded-md bg-cyan-accent py-2 text-sm font-bold text-surface-950">
              保存する
            </button>
          </form>
        )}

        <div className="space-y-1.5">
          {customTerms.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-2 rounded-lg bg-surface-800 px-3 py-2 text-xs"
            >
              <span className="text-slate-200">
                {t.term} <span className="text-slate-500">（{t.category}）</span>
              </span>
              <button type="button" onClick={() => deleteCustomTerm(t.id)} aria-label="削除">
                <Trash2 size={13} className="text-slate-500 hover:text-rose-400" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- カスタムレシピ --- */}
      <div className="mb-4">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-300">Myレシピ（{customRecipes.length}件）</h3>
          <button
            type="button"
            onClick={() => setShowRecipeForm((v) => !v)}
            className="flex items-center gap-1 rounded-full bg-surface-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-surface-700"
          >
            <Plus size={12} />
            追加
          </button>
        </div>

        {showRecipeForm && (
          <form onSubmit={handleAddRecipe} className="mb-3 space-y-2 rounded-lg bg-surface-800 p-3">
            <input
              required
              placeholder="レシピ名（例: 自分だけのLo-Fiサックス音）"
              value={recipeForm.title}
              onChange={(e) => setRecipeForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                placeholder="雰囲気タグ名（自由記述）"
                value={recipeForm.moodTag}
                onChange={(e) => setRecipeForm((f) => ({ ...f, moodTag: e.target.value }))}
                className="rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
              />
              <input
                placeholder="対象パート"
                value={recipeForm.targetPart}
                onChange={(e) => setRecipeForm((f) => ({ ...f, targetPart: e.target.value }))}
                className="rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
              />
            </div>
            <input
              placeholder="音源の検索キーワード（HALion Sonic内）"
              value={recipeForm.instrument.searchKeyword}
              onChange={(e) =>
                setRecipeForm((f) => ({ ...f, instrument: { ...f.instrument, searchKeyword: e.target.value } }))
              }
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <input
              placeholder="プリセット例"
              value={recipeForm.instrument.presetExample}
              onChange={(e) =>
                setRecipeForm((f) => ({ ...f, instrument: { ...f.instrument, presetExample: e.target.value } }))
              }
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <input
              placeholder="音源のコツ"
              value={recipeForm.instrument.tip}
              onChange={(e) => setRecipeForm((f) => ({ ...f, instrument: { ...f.instrument, tip: e.target.value } }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />

            <p className="pt-1 text-[11px] font-semibold text-slate-400">インサートエフェクト</p>
            {recipeForm.inserts.map((ins, i) => (
              <div key={i} className="space-y-1 rounded-md bg-surface-900 p-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">スロット{ins.slot}</span>
                  {recipeForm.inserts.length > 1 && (
                    <button type="button" onClick={() => removeInsertRow(i)}>
                      <Trash2 size={12} className="text-slate-500 hover:text-rose-400" />
                    </button>
                  )}
                </div>
                <input
                  placeholder="エフェクト名（例: StudioEQ）"
                  value={ins.effect}
                  onChange={(e) => updateInsert(i, { effect: e.target.value })}
                  className="w-full rounded bg-surface-800 px-2 py-1 text-xs text-slate-100"
                />
                <input
                  placeholder="設定値"
                  value={ins.settings}
                  onChange={(e) => updateInsert(i, { settings: e.target.value })}
                  className="w-full rounded bg-surface-800 px-2 py-1 text-xs text-slate-100"
                />
                <input
                  placeholder="理由"
                  value={ins.reason}
                  onChange={(e) => updateInsert(i, { reason: e.target.value })}
                  className="w-full rounded bg-surface-800 px-2 py-1 text-xs text-slate-100"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={addInsertRow}
              className="w-full rounded-md border border-dashed border-surface-700 py-1.5 text-xs text-slate-400"
            >
              + インサートを追加
            </button>

            <p className="pt-1 text-[11px] font-semibold text-slate-400">センドエフェクト</p>
            <input
              placeholder="エフェクト名（例: RoomWorks SE）"
              value={recipeForm.send.effect}
              onChange={(e) => setRecipeForm((f) => ({ ...f, send: { ...f.send, effect: e.target.value } }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <input
              placeholder="設定値"
              value={recipeForm.send.settings}
              onChange={(e) => setRecipeForm((f) => ({ ...f, send: { ...f.send, settings: e.target.value } }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <input
              placeholder="理由"
              value={recipeForm.send.reason}
              onChange={(e) => setRecipeForm((f) => ({ ...f, send: { ...f.send, reason: e.target.value } }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <textarea
              placeholder="打ち込みのコツ"
              value={recipeForm.cubaseWorkTip}
              onChange={(e) => setRecipeForm((f) => ({ ...f, cubaseWorkTip: e.target.value }))}
              className="w-full rounded-md bg-surface-900 px-2.5 py-1.5 text-sm text-slate-100"
            />
            <button type="submit" className="w-full rounded-md bg-cyan-accent py-2 text-sm font-bold text-surface-950">
              保存する
            </button>
          </form>
        )}

        <div className="space-y-2">
          {customRecipes.map((r) => (
            <div key={r.id} className="relative">
              <SoundRecipeSection recipe={r} />
              <button
                type="button"
                onClick={() => handleDeleteRecipe(r.id)}
                aria-label="削除"
                className="absolute right-2 top-2 rounded-full bg-surface-950/80 p-1.5 text-slate-400 hover:text-rose-400"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- バックアップ --- */}
      <div className="flex flex-wrap gap-2 border-t border-surface-700 pt-3">
        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-1.5 rounded-lg bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700"
        >
          <Download size={13} />
          JSONでバックアップ
        </button>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700">
          <Upload size={13} />
          統合インポート
          <input
            ref={mergeInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleImport(e.target.files?.[0], 'merge')}
          />
        </label>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-surface-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-surface-700">
          <Upload size={13} />
          上書きインポート
          <input
            ref={overwriteInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => void handleImport(e.target.files?.[0], 'overwrite')}
          />
        </label>
      </div>
      {importMessage && <p className="mt-2 text-xs text-slate-400">{importMessage}</p>}
    </section>
  );
}
