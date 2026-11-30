// ============================================================================
// theme.ts
// ライトモード／ダークモードの切替・永続化ユーティリティ。
// 色の実体（CSS変数）はsrc/index.cssで定義しており、ここではdocumentElementへの
// data-theme属性の付け外しとlocalStorageへの保存・復元のみを行う。
// ============================================================================

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'dtm-app:theme';

function isBrowserEnv(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/** 保存済みのテーマ設定を読み込む。未保存・読み込み失敗時はダーク（既定）。 */
export function getStoredTheme(): ThemeMode {
  if (!isBrowserEnv()) return 'dark';
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

/** テーマをlocalStorageへ保存する。 */
export function setStoredTheme(theme: ThemeMode): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // 保存容量超過・プライベートモード等は静かに無視する（致命的ではないため）。
  }
}

/** documentElementへdata-theme属性を適用する（実際の見た目の切替本体）。 */
export function applyTheme(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
}
