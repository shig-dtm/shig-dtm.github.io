// ============================================================================
// personalLibraryStorage.ts
// 「Myレシピ＆カスタム用語帳」（Phase D）のlocalStorage永続化層。
// ユーザー自身が登録した音作りレシピ・用語辞典エントリを保存し、
// JSONエクスポート/インポート（バックアップ・移行用）に対応する。
// ============================================================================

import type { SoundRecipe, GlossaryTerm } from '@/types';

const KEY_CUSTOM_RECIPES = 'dtm-app:custom-recipes';
const KEY_CUSTOM_GLOSSARY = 'dtm-app:custom-glossary';

function isBrowserEnv(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!isBrowserEnv()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 保存容量超過・プライベートモード等は静かに無視する（致命的ではないため）。
  }
}

// ---------------------------------------------------------------------------
// カスタム音作りレシピ
// ---------------------------------------------------------------------------

export function getCustomRecipes(): SoundRecipe[] {
  return readJson<SoundRecipe[]>(KEY_CUSTOM_RECIPES, []);
}

export function saveCustomRecipes(recipes: SoundRecipe[]): void {
  writeJson(KEY_CUSTOM_RECIPES, recipes);
}

export function addCustomRecipe(recipe: SoundRecipe): void {
  saveCustomRecipes([...getCustomRecipes(), recipe]);
}

export function updateCustomRecipe(id: string, updated: SoundRecipe): void {
  saveCustomRecipes(getCustomRecipes().map((r) => (r.id === id ? updated : r)));
}

export function deleteCustomRecipe(id: string): void {
  saveCustomRecipes(getCustomRecipes().filter((r) => r.id !== id));
}

// ---------------------------------------------------------------------------
// カスタム用語辞典エントリ
// ---------------------------------------------------------------------------

export function getCustomGlossaryTerms(): GlossaryTerm[] {
  return readJson<GlossaryTerm[]>(KEY_CUSTOM_GLOSSARY, []);
}

export function saveCustomGlossaryTerms(terms: GlossaryTerm[]): void {
  writeJson(KEY_CUSTOM_GLOSSARY, terms);
}

export function addCustomGlossaryTerm(term: GlossaryTerm): void {
  saveCustomGlossaryTerms([...getCustomGlossaryTerms(), term]);
}

export function updateCustomGlossaryTerm(id: string, updated: GlossaryTerm): void {
  saveCustomGlossaryTerms(getCustomGlossaryTerms().map((t) => (t.id === id ? updated : t)));
}

export function deleteCustomGlossaryTerm(id: string): void {
  saveCustomGlossaryTerms(getCustomGlossaryTerms().filter((t) => t.id !== id));
}

// ---------------------------------------------------------------------------
// バックアップ（JSONエクスポート／インポート）
// ---------------------------------------------------------------------------

export interface PersonalLibraryBundle {
  exportedAt: string;
  customRecipes: SoundRecipe[];
  customGlossaryTerms: GlossaryTerm[];
}

export function exportPersonalLibrary(): PersonalLibraryBundle {
  return {
    exportedAt: new Date().toISOString(),
    customRecipes: getCustomRecipes(),
    customGlossaryTerms: getCustomGlossaryTerms(),
  };
}

export function downloadPersonalLibraryAsJsonFile(bundle: PersonalLibraryBundle, filename?: string): void {
  if (!isBrowserEnv()) return;
  const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename ?? `dtm-app-my-library-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function parsePersonalLibraryFromFile(file: File): Promise<PersonalLibraryBundle> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('ファイルの形式が正しくありません（JSONとして読み込めませんでした）。');
  }
  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !Array.isArray((parsed as PersonalLibraryBundle).customRecipes) ||
    !Array.isArray((parsed as PersonalLibraryBundle).customGlossaryTerms)
  ) {
    throw new Error('バックアップファイルの構造が想定と異なります。');
  }
  return parsed as PersonalLibraryBundle;
}

/** インポート方式: 'merge'=idが重複しないものだけ追加、'overwrite'=既存のMyライブラリを完全に置き換え。 */
export function importPersonalLibrary(bundle: PersonalLibraryBundle, mode: 'merge' | 'overwrite'): void {
  if (mode === 'overwrite') {
    saveCustomRecipes(bundle.customRecipes);
    saveCustomGlossaryTerms(bundle.customGlossaryTerms);
    return;
  }
  const existingRecipes = getCustomRecipes();
  const existingRecipeIds = new Set(existingRecipes.map((r) => r.id));
  const mergedRecipes = [...existingRecipes, ...bundle.customRecipes.filter((r) => !existingRecipeIds.has(r.id))];
  saveCustomRecipes(mergedRecipes);

  const existingTerms = getCustomGlossaryTerms();
  const existingTermIds = new Set(existingTerms.map((t) => t.id));
  const mergedTerms = [...existingTerms, ...bundle.customGlossaryTerms.filter((t) => !existingTermIds.has(t.id))];
  saveCustomGlossaryTerms(mergedTerms);
}
