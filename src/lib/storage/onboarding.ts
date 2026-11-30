// ============================================================================
// onboarding.ts
// 初回訪問ガイド（クイックガイド）の表示状態をlocalStorageで永続化するユーティリティ。
// 一度閉じた・試した後は次回以降表示しない。
// ============================================================================

const STORAGE_KEY = 'dtm-app:onboarding-dismissed';

function isBrowserEnv(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/** 初回訪問ガイドを既に閉じた/試した（＝再表示不要）かどうか。 */
export function getHasVisited(): boolean {
  if (!isBrowserEnv()) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

/** 初回訪問ガイドを閉じた/試したことを記録する。 */
export function markVisited(): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, 'true');
  } catch {
    // 保存容量超過・プライベートモード等は静かに無視する（致命的ではないため）。
  }
}
