// ============================================================================
// guide/tools/index.ts
// 便利ツールの一覧と、一覧ページ（/tools/）。ツールを足すときはここに import を1行足す。
// ============================================================================

import { escapeHtml, toolCta, type GuidePage } from '../render';
import type { ToolDef } from './types';
import { tool as transpose } from './transpose/page';
import { tool as keyFinder } from './key-finder/page';
import { tool as delayCalc } from './delay-calc/page';
import { tool as scaleChart } from './scale-chart/page';

export const TOOLS: ToolDef[] = [transpose, keyFinder, scaleChart, delayCalc];

export function toolCard(t: ToolDef): string {
  return `<li><a href="/${t.page.path}"><span class="t">${escapeHtml(t.name)}</span><span class="d">${escapeHtml(t.page.summary)}</span></a></li>`;
}

export const TOOLS_INDEX_PAGE: GuidePage = {
  path: 'tools/',
  title: 'DTM・作曲の便利ツール｜移調・キー判定・ディレイ計算など',
  description:
    'コード譜の移調、コード進行からのキー判定、スケールとダイアトニックコードの早見表、BPMからのディレイタイム計算など、DTM・作曲で使える無料の便利ツールです。登録不要でブラウザだけで使えます。',
  summary: '',
  published: '2026-12-04',
  body: `
<p class="lead">作曲や打ち込みの途中で「ちょっと調べたい」「計算したい」ときに使える、無料の便利ツールです。登録不要で、ブラウザだけで動きます。入力した内容が外部に送信されることはありません。</p>
<ul class="card-list">
${TOOLS.map(toolCard).join('\n')}
</ul>
${toolCta('コード進行の自動生成から伴奏・ドラム・ベースの作成、MIDI書き出しまでは、ツール本体でまとめてできます。')}
`,
};
