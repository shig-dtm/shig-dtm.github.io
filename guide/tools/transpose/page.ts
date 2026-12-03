// 仮の定義（担当の作業で中身を作る）
import type { ToolDef } from '../types';
import { toolScript } from '../types';

export const tool: ToolDef = {
  id: 'transpose',
  name: '移調ツール',
  page: {
    path: 'tools/transpose/',
    title: '移調ツール',
    description: '移調ツール（準備中）',
    summary: '移調ツール（準備中）',
    published: '2026-12-04',
    body: '<p>準備中です。</p><div id="tool-root"></div>',
    scripts: [toolScript('transpose')],
  },
};
