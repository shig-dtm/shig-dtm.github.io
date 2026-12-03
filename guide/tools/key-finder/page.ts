// 仮の定義（担当の作業で中身を作る）
import type { ToolDef } from '../types';
import { toolScript } from '../types';

export const tool: ToolDef = {
  id: 'key-finder',
  name: 'キー判定ツール',
  page: {
    path: 'tools/key-finder/',
    title: 'キー判定ツール',
    description: 'キー判定ツール（準備中）',
    summary: 'キー判定ツール（準備中）',
    published: '2026-12-04',
    body: '<p>準備中です。</p><div id="tool-root"></div>',
    scripts: [toolScript('key-finder')],
  },
};
