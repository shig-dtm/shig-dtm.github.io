import { useState } from 'react';
import { Play, Sparkles, X } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { getHasVisited, markVisited } from '@/lib/storage/onboarding';

const DEMO_PRESET_ID = 'edm_future_bass_hybrid';

/**
 * 初回訪問時のみ表示するクイックガイドバナー。
 * 「まずはお試し」ボタンでデモプロジェクト（Kawaii Future Bass構成）を即座に生成・再生し、
 * 1.雰囲気を選ぶ → 2.試聴する → 3.MIDI書き出し という基本的な流れを体験できるようにする。
 * 一度閉じる・お試しを押すと、以後は再表示しない（localStorageに記録）。
 */
export default function OnboardingBanner() {
  const [dismissed, setDismissed] = useState(() => getHasVisited());
  const [isStarting, setIsStarting] = useState(false);
  const { generateSongStructure, setActiveTab } = useProject();
  const { togglePlay, isPlaying } = usePlayback();

  if (dismissed) return null;

  function handleDismiss() {
    markVisited();
    setDismissed(true);
  }

  async function handleTryDemo() {
    setIsStarting(true);
    try {
      generateSongStructure(DEMO_PRESET_ID);
      setActiveTab('construction');
      if (!isPlaying) {
        await togglePlay();
      }
    } finally {
      setIsStarting(false);
      markVisited();
      setDismissed(true);
    }
  }

  return (
    <div className="border-b border-surface-700 bg-surface-900/80 px-3 py-3 sm:px-4">
      <div className="mx-auto flex max-w-2xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 text-xs text-slate-300 sm:text-sm">
          <p className="mb-1 font-bold text-slate-100">はじめての方へ：基本の流れ</p>
          <p className="text-slate-400">
            <span className="font-semibold text-cyan-accent">1. 雰囲気を選ぶ</span> →{' '}
            <span className="font-semibold text-cyan-accent">2. 試聴する</span> →{' '}
            <span className="font-semibold text-cyan-accent">3. MIDI書き出し</span>{' '}
            の3ステップだけで、作曲の土台が作れます。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void handleTryDemo()}
            disabled={isStarting}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-cyan-accent px-3 py-2 text-xs font-bold text-surface-950 transition hover:brightness-110 disabled:opacity-60 sm:text-sm"
          >
            {isStarting ? <Play size={14} /> : <Sparkles size={14} />}
            まずはお試し（デモを再生）
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="閉じる"
            className="rounded-full p-1.5 text-slate-500 hover:bg-surface-800 hover:text-slate-300"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
