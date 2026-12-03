// ============================================================================
// guide/tools/types.ts
// 「便利ツール」（tools/◯◯/）の1ページ分の定義。
// 各ツールは guide/tools/<id>/ の1フォルダで完結させる:
//   page.ts  … ページの文章・メタ情報（この ToolDef を export する）
//   app.ts   … ブラウザで動く画面の処理（plugin.ts が esbuild で tools/<id>/app.js にまとめる）
//   logic.ts … 計算などの純粋な処理（app.ts から使い、logic.test.ts でテストする）
// ============================================================================

import type { GuidePage } from '../render';

export interface ToolDef {
  /** URL とフォルダ名に使う ID（例: 'transpose' → /tools/transpose/） */
  id: string;
  /** 一覧のカードやリンクに出す短い名前（例: 「移調ツール」） */
  name: string;
  page: GuidePage;
}

/** ツールのページが読み込むスクリプトのパス（plugin.ts の出力先と一致させる） */
export function toolScript(id: string): string {
  return `/tools/${id}/app.js`;
}
