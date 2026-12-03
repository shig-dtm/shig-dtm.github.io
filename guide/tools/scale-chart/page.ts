// 仮の定義（担当の作業で中身を作る）
import type { ToolDef } from '../types';
import { toolScript } from '../types';

export const tool: ToolDef = {
  id: 'scale-chart',
  name: 'スケール・コード早見表',
  page: {
    path: 'tools/scale-chart/',
    title: 'スケール・コード早見表',
    description: 'スケール・コード早見表（準備中）',
    summary: 'スケール・コード早見表（準備中）',
    published: '2026-12-04',
    body: '<p>準備中です。</p><div id="tool-root"></div>',
    scripts: [toolScript('scale-chart')],
  },
};
