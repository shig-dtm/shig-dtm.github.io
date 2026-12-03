import { useState } from 'react';
import { BookText, Play, Sparkles, X } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { markVisited } from '@/lib/storage/onboarding';
import HelpManualModal from './HelpManualModal';

const DEMO_PRESET_ID = 'edm_future_bass_hybrid';

interface OnboardingBannerProps {
  /** 表示するかどうか。初回訪問時の自動表示と、ヘッダーの「？使い方」ボタンからの再表示の両方で使う。 */
  open: boolean;
  /** 閉じる・お試しを実行した時に呼ばれる。 */
  onClose: () => void;
}

/**
 * 基本の流れを説明するクイックガイドバナー。
 * 「まずはお試し」ボタンでデモプロジェクト（Kawaii Future Bass構成）を即座に生成・再生し、
 * 1.雰囲気を選ぶ → 2.試聴する → 3.MIDI書き出し という基本的な流れを体験できるようにする。
 * 表示状態は親（Shell）が持つ。初回訪問時は自動で開き、一度閉じる・お試しを押すと
 * localStorageに記録されて次回以降は自動では開かなくなるが、ヘッダーの「？使い方」
 * ボタンからはいつでも再表示できる。
 */
export default function OnboardingBanner({ open, onClose }: OnboardingBannerProps) {
  const [isStarting, setIsStarting] = useState(false);
  const [isManualOpen, setIsManualOpen] = useState(false);
  const { generateSongStructure, setActiveTab } = useProject();
  const { togglePlay, isPlaying } = usePlayback();

  if (!open) return null;

  function handleDismiss() {
    markVisited();
    onClose();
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
      onClose();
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
            の3ステップで、コード進行・伴奏・ドラム・ベースの土台が作れます。
          </p>
          <button
            type="button"
            onClick={() => setIsManualOpen(true)}
            className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-cyan-accent underline-offset-2 hover:underline"
          >
            <BookText size={12} />
            見ただけでは分からない方は、文章の説明書を読む
          </button>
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
      <HelpManualModal open={isManualOpen} onClose={() => setIsManualOpen(false)} />
    </div>
  );
}
