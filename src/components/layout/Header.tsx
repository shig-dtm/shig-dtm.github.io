import { useEffect, useState } from 'react';
import {
  BookOpen,
  FolderOpen,
  GraduationCap,
  HelpCircle,
  Moon,
  Pause,
  Play,
  Redo2,
  Repeat,
  Sun,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { usePlayback } from '@/contexts/PlaybackContext';
import { useGlossary } from '@/contexts/GlossaryContext';
import { isTypingTarget } from '@/lib/dom/isTypingTarget';
import { applyTheme, getStoredTheme, setStoredTheme, type ThemeMode } from '@/lib/theme';
import ProjectManagerModal from './ProjectManagerModal';

function MuteButton({ label, muted, onToggle }: { label: string; muted: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${label}ミュート切り替え`}
      title={`${label}ミュート`}
      className={`flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 text-xs ${
        muted ? 'bg-red-900/40 text-red-300' : 'text-slate-400 hover:bg-surface-800'
      }`}
    >
      {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
      {label}
    </button>
  );
}

const AUTOSAVE_LABEL: Record<'idle' | 'pending' | 'saved', string> = {
  idle: '',
  pending: '保存中…',
  saved: '保存済み',
};

export default function Header({ onOpenGuide }: { onOpenGuide: () => void }) {
  const {
    title,
    bpm,
    setBpm,
    timeSignature,
    setTimeSignature,
    hasGenerated,
    bassNotes,
    counterMelodyNotes,
    drumNotes,
    canUndo,
    canRedo,
    undo,
    redo,
    autosaveStatus,
  } = useProject();
  const {
    isPlaying,
    isLooping,
    isAccompanimentMuted,
    isMelodyMuted,
    isBassMuted,
    isCounterMelodyMuted,
    isDrumsMuted,
    togglePlay,
    setLooping,
    setAccompanimentMuted,
    setMelodyMuted,
    setBassMuted,
    setCounterMelodyMuted,
    setDrumsMuted,
  } = usePlayback();
  const { openDictionary } = useGlossary();
  const [isProjectManagerOpen, setIsProjectManagerOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());

  // BPM入力欄は入力中の文字列をローカルに保持し、確定時（blur・Enter）にのみ
  // 範囲補正してプロジェクトへ反映する（1打鍵ごとの補正・履歴追加を防ぐため）。
  const [bpmText, setBpmText] = useState(() => String(bpm));
  useEffect(() => {
    setBpmText(String(bpm));
  }, [bpm]);

  const commitBpmText = () => {
    // 全角数字も受け付ける。
    const normalized = bpmText.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).trim();
    const parsed = Number(normalized);
    if (normalized === '' || !Number.isFinite(parsed)) {
      setBpmText(String(bpm));
      return;
    }
    const next = Math.min(220, Math.max(40, Math.round(parsed)));
    setBpmText(String(next));
    if (next !== bpm) setBpm(next);
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    applyTheme(next);
    setStoredTheme(next);
  };

  // スペースキーで再生/停止をトグルする（DAW・動画プレイヤー等でおなじみの標準的な割り当て）。
  // フォーム要素入力中は本来のスペース入力を優先し、割り込まない。
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat) return;
      if (isTypingTarget(event.target)) return;
      if (!hasGenerated) return;
      event.preventDefault();
      void togglePlay();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [hasGenerated, togglePlay]);

  return (
    <header className="border-b border-surface-700 bg-surface-900 px-3 py-2 sm:px-4">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <span className="shrink-0 text-base font-bold text-cyan-accent sm:text-lg">DTM作曲支援ラボ</span>

        <button
          type="button"
          onClick={() => setIsProjectManagerOpen(true)}
          className="flex h-9 max-w-[9rem] items-center gap-1.5 rounded-lg border border-surface-700 bg-surface-800 px-2.5 text-xs font-semibold text-slate-200 hover:bg-surface-700 sm:max-w-[14rem]"
          title="プロジェクト管理（名前変更・新規作成・切替・削除・エクスポート/インポート）"
        >
          <FolderOpen size={14} className="shrink-0 text-cyan-accent" />
          <span className="truncate">{title || '（無題）'}</span>
        </button>

        {AUTOSAVE_LABEL[autosaveStatus] && (
          <span className="hidden shrink-0 text-[11px] text-slate-500 sm:inline">{AUTOSAVE_LABEL[autosaveStatus]}</span>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={undo}
            disabled={!canUndo}
            aria-label="元に戻す"
            title="元に戻す（Cmd/Ctrl+Z）"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 hover:bg-surface-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={!canRedo}
            aria-label="やり直す"
            title="やり直す（Cmd/Ctrl+Shift+Z）"
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-300 hover:bg-surface-800 disabled:cursor-not-allowed disabled:opacity-30"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-xs text-slate-400">BPM</label>
          <input
            type="text"
            inputMode="numeric"
            aria-label="BPM"
            value={bpmText}
            onChange={(e) => setBpmText(e.target.value)}
            onBlur={commitBpmText}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) e.currentTarget.blur();
            }}
            className="h-9 w-16 rounded-lg border border-surface-700 bg-surface-800 px-2 text-center text-sm text-slate-100 focus:border-cyan-accent focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-xs text-slate-400">拍子</label>
          <select
            value={`${timeSignature.numerator}/${timeSignature.denominator}`}
            onChange={(e) => {
              const [n, d] = e.target.value.split('/').map(Number);
              setTimeSignature({ numerator: n, denominator: d });
            }}
            className="h-9 rounded-lg border border-surface-700 bg-surface-800 px-2 text-sm text-slate-100 focus:border-cyan-accent focus:outline-none"
          >
            <option value="4/4">4/4</option>
            <option value="3/4">3/4</option>
            <option value="6/8">6/8</option>
          </select>
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => void togglePlay()}
            disabled={!hasGenerated}
            aria-label={isPlaying ? '停止' : '再生'}
            title={`${isPlaying ? '停止' : '再生'}（スペースキー）`}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-accent text-surface-950 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            type="button"
            onClick={() => setLooping(!isLooping)}
            aria-label="ループ切り替え"
            className={`flex h-9 w-9 items-center justify-center rounded-full ${
              isLooping ? 'bg-cyan-accent/20 text-cyan-accent' : 'text-slate-400 hover:bg-surface-800'
            }`}
          >
            <Repeat size={16} />
          </button>
          <MuteButton label="伴奏" muted={isAccompanimentMuted} onToggle={() => setAccompanimentMuted(!isAccompanimentMuted)} />
          <MuteButton label="メロディ" muted={isMelodyMuted} onToggle={() => setMelodyMuted(!isMelodyMuted)} />
          {bassNotes.length > 0 && (
            <MuteButton label="ベース" muted={isBassMuted} onToggle={() => setBassMuted(!isBassMuted)} />
          )}
          {counterMelodyNotes.length > 0 && (
            <MuteButton
              label="対旋律"
              muted={isCounterMelodyMuted}
              onToggle={() => setCounterMelodyMuted(!isCounterMelodyMuted)}
            />
          )}
          {drumNotes.length > 0 && (
            <MuteButton label="ドラム" muted={isDrumsMuted} onToggle={() => setDrumsMuted(!isDrumsMuted)} />
          )}
          <button
            type="button"
            onClick={openDictionary}
            className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-accent/15 px-3 text-xs font-semibold text-amber-accent hover:bg-amber-accent/25"
          >
            <BookOpen size={15} />
            用語辞典
          </button>
          {/* 作曲ガイドは別ページ（ビルド時に静的HTMLとして出力: guide/plugin.ts）。作業中の内容を残すため新しいタブで開く */}
          <a
            href="./guide/"
            target="_blank"
            rel="noopener"
            className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-cyan-accent/15 px-3 text-xs font-semibold text-cyan-accent hover:bg-cyan-accent/25"
            title="コード進行の仕組みを解説した作曲ガイドを開く（新しいタブ）"
          >
            <GraduationCap size={15} />
            作曲ガイド
          </a>
          <button
            type="button"
            onClick={onOpenGuide}
            className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-cyan-accent/15 px-3 text-xs font-semibold text-cyan-accent hover:bg-cyan-accent/25"
            title="使い方ガイドを表示"
          >
            <HelpCircle size={15} />
            使い方
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
            title={theme === 'dark' ? 'ライトモードに切り替え' : 'ダークモードに切り替え'}
            className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>

      <ProjectManagerModal open={isProjectManagerOpen} onClose={() => setIsProjectManagerOpen(false)} />
    </header>
  );
}
