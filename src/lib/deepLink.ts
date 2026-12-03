// ============================================================================
// deepLink.ts
// 作曲ガイドの記事から「この進行をツールで試す」で開かれたときのURLパラメータを読む。
//   ?progression=oudou      → 「有名進行から生成」タブで王道進行を選んだ状態にする
//   ?mood=lofi_chill        → 「雰囲気から生成」タブでその雰囲気を選んだ状態にする
// 生成までは自動で行わない（保存中のプロジェクトのコード進行を上書きしてしまうため）。
// 記事側のリンクは guide/render.ts の toolCta が作る。
// ============================================================================

import { FAMOUS_PROGRESSIONS, MOOD_TAGS, type FamousProgressionId, type MoodTagId } from '@/types';

export type DeepLink =
  | { kind: 'famous'; id: FamousProgressionId; label: string }
  | { kind: 'mood'; id: MoodTagId; label: string };

const PARAM_KEYS = ['progression', 'mood'] as const;

export function parseDeepLink(search: string): DeepLink | null {
  const params = new URLSearchParams(search);
  const progression = params.get('progression');
  if (progression) {
    const p = FAMOUS_PROGRESSIONS.find((x) => x.id === progression);
    if (p) return { kind: 'famous', id: p.id, label: p.label };
  }
  const mood = params.get('mood');
  if (mood) {
    const m = MOOD_TAGS.find((x) => x.id === mood);
    if (m) return { kind: 'mood', id: m.id, label: m.label };
  }
  return null;
}

/** 読み込み時のURLから一度だけ求めた値（各コンポーネントの初期状態に使う） */
export const initialDeepLink: DeepLink | null =
  typeof window === 'undefined' ? null : parseDeepLink(window.location.search);

/** 再読み込みで同じ選択がやり直されないよう、URLから deep link 用のパラメータだけを消す（utm 等は残す） */
export function clearDeepLinkParams(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  let changed = false;
  for (const key of PARAM_KEYS) {
    if (url.searchParams.has(key)) {
      url.searchParams.delete(key);
      changed = true;
    }
  }
  if (changed) window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
}
