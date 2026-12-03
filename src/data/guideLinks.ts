// ============================================================================
// ツール → 作曲ガイド記事（guide/ でビルド時に生成される静的ページ）への導線。
// guide/ 側のファイルはアプリのtsconfig（src のみ）の外にあり直接importできないため、
// アプリから張ってよい記事パスをここに一元管理する。
// 実在チェックは guide/guideLinks.test.ts（ARTICLES と照合）で行う。
// このファイルは tsconfig.node.json からも読まれるため、他モジュールをimportしないこと。
// ============================================================================

/** アプリ内からリンクしている作曲ガイド記事のパス（guide/content*.ts の path と同じ表記）。 */
export const GUIDE_PATHS = [
  'guide/degree/',
  'guide/melody-notes/',
  'guide/slash-chords/',
  'guide/modulation/',
  'guide/drum-patterns/',
  'guide/bassline/',
  'guide/kawaii-future-bass/',
  'guide/lofi-chords/',
  'guide/citypop-chords/',
] as const;

export type GuidePath = (typeof GUIDE_PATHS)[number];

/** アプリのページ（ドメイン直下）から記事を開くための相対URL。 */
export function guideHref(path: GuidePath): string {
  return `./${path}`;
}

/**
 * 雰囲気タグ → 対応する解説記事。記事が無い雰囲気はリンクを出さない。
 * キーは MoodTagId と同じ文字列（このファイルではimportを避けるため string で持つ）。
 */
export const MOOD_GUIDE_LINKS: Record<string, { path: GuidePath; label: string }> = {
  lofi_chill: { path: 'guide/lofi-chords/', label: 'Lo-Fiのコード進行と作り方を読む' },
  midnight_drive_citypop: { path: 'guide/citypop-chords/', label: 'シティポップのコード進行と作り方を読む' },
  kawaii_future_bass: { path: 'guide/kawaii-future-bass/', label: 'Kawaii Future Bassの作り方を読む' },
};
