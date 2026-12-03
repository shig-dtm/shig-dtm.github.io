// 仮の定義（担当の作業で中身を作る）
import type { ToolDef } from '../types';
import { toolScript } from '../types';

export const tool: ToolDef = {
  id: 'delay-calc',
  name: 'ディレイタイム計算',
  page: {
    path: 'tools/delay-calc/',
    title: 'ディレイタイム計算',
    description: 'ディレイタイム計算（準備中）',
    summary: 'ディレイタイム計算（準備中）',
    published: '2026-12-04',
    body: '<p>準備中です。</p><div id="tool-root"></div>',
    scripts: [toolScript('delay-calc')],
  },
};
