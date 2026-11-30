// ============================================================================
// PlaybackContext.tsx
// 再生系の状態（再生中フラグ・ループ・各トラックミュート・プレイヘッド位置）と
// Tone.jsベースの PlaybackEngine 制御を ProjectContext から分離したコンテキスト。
//
// currentPlayheadTick は再生中100ms間隔で更新され続けるため、これをProjectContextに
// 同居させたままだと「コード進行やメロディしか見ていないコンポーネント」まで
// 再生のたびに再レンダリングされてしまっていた。再生に無関係な画面（辞典タブ等）が
// 再生中も不要に再レンダリングされないよう、独立したコンテキストに切り出す。
// ============================================================================

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { TimeSignature, MidiTrackKind, MidiNoteEvent } from '@/types';
import { PlaybackEngine } from '@/lib/audio';
import { useProject } from './ProjectContext';

interface PlaybackContextValue {
  isPlaying: boolean;
  isLooping: boolean;
  isAccompanimentMuted: boolean;
  isMelodyMuted: boolean;
  isBassMuted: boolean;
  isCounterMelodyMuted: boolean;
  isDrumsMuted: boolean;
  currentPlayheadTick: number;
  togglePlay: () => Promise<void>;
  setLooping: (enabled: boolean) => void;
  setAccompanimentMuted: (muted: boolean) => void;
  setMelodyMuted: (muted: boolean) => void;
  setBassMuted: (muted: boolean) => void;
  setCounterMelodyMuted: (muted: boolean) => void;
  setDrumsMuted: (muted: boolean) => void;
  previewNote: (midiPitch: number) => Promise<void>;
}

const PlaybackContext = createContext<PlaybackContextValue | null>(null);

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const { currentSection, bpm, timeSignature } = useProject();

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLoopingState] = useState(true);
  const [isAccompanimentMuted, setIsAccompanimentMutedState] = useState(false);
  const [isMelodyMuted, setIsMelodyMutedState] = useState(false);
  const [isBassMuted, setIsBassMutedState] = useState(false);
  const [isCounterMelodyMuted, setIsCounterMelodyMutedState] = useState(false);
  const [isDrumsMuted, setIsDrumsMutedState] = useState(false);
  const [currentPlayheadTick, setCurrentPlayheadTick] = useState(0);

  const engineRef = useRef<PlaybackEngine | null>(null);
  // エンジン生成effectは初回のisLoopingだけを使うため、クロージャに閉じ込めず
  // 常に最新値を参照できるようrefにも保持する。
  const isLoopingRef = useRef(isLooping);
  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);

  // エンジンの生成〜破棄を1つのeffectにまとめ、マウント時に生成・アンマウント時に破棄する。
  // React 18 StrictMode（開発時）はマウント→クリーンアップ→再マウントを模擬実行するため、
  // 「レンダー中にrefへ遅延生成して、別のeffectでdisposeする」実装だと、模擬アンマウントで
  // 一度disposeされた後、再マウント時に同じ（破棄済みの）インスタンスを使い回してしまい
  // 「Synth was already disposed」エラーになる。生成・破棄を同じeffect内で対にすることで、
  // 再マウントのたびに新しいインスタンスが作られるようにする。
  useEffect(() => {
    const engine = new PlaybackEngine();
    engineRef.current = engine;
    engine.setLoop(isLoopingRef.current);
    const unsubscribe = engine.onPositionChange((tick) => setCurrentPlayheadTick(tick));
    return () => {
      unsubscribe();
      engine.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tracks = currentSection.tracks as Partial<Record<MidiTrackKind, MidiNoteEvent[]>>;
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.loadArrangement(tracks, bpm, timeSignature);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSection, bpm, timeSignature]);

  const togglePlay = useCallback(async () => {
    const engine = engineRef.current!;
    await engine.ensureAudioContextStarted();
    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
    } else {
      engine.play();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const setLooping = useCallback((enabled: boolean) => {
    setIsLoopingState(enabled);
    engineRef.current?.setLoop(enabled);
  }, []);

  const setAccompanimentMuted = useCallback((muted: boolean) => {
    setIsAccompanimentMutedState(muted);
    engineRef.current?.setAccompanimentMuted(muted);
  }, []);

  const setMelodyMuted = useCallback((muted: boolean) => {
    setIsMelodyMutedState(muted);
    engineRef.current?.setMelodyMuted(muted);
  }, []);

  const setBassMuted = useCallback((muted: boolean) => {
    setIsBassMutedState(muted);
    engineRef.current?.setBassMuted(muted);
  }, []);

  const setCounterMelodyMuted = useCallback((muted: boolean) => {
    setIsCounterMelodyMutedState(muted);
    engineRef.current?.setCounterMelodyMuted(muted);
  }, []);

  const setDrumsMuted = useCallback((muted: boolean) => {
    setIsDrumsMutedState(muted);
    engineRef.current?.setDrumsMuted(muted);
  }, []);

  const previewNote = useCallback(async (midiPitch: number) => {
    const engine = engineRef.current!;
    await engine.ensureAudioContextStarted();
    engine.previewNote(midiPitch);
  }, []);

  const value = useMemo<PlaybackContextValue>(
    () => ({
      isPlaying,
      isLooping,
      isAccompanimentMuted,
      isMelodyMuted,
      isBassMuted,
      isCounterMelodyMuted,
      isDrumsMuted,
      currentPlayheadTick,
      togglePlay,
      setLooping,
      setAccompanimentMuted,
      setMelodyMuted,
      setBassMuted,
      setCounterMelodyMuted,
      setDrumsMuted,
      previewNote,
    }),
    [
      isPlaying,
      isLooping,
      isAccompanimentMuted,
      isMelodyMuted,
      isBassMuted,
      isCounterMelodyMuted,
      isDrumsMuted,
      currentPlayheadTick,
      togglePlay,
      setLooping,
      setAccompanimentMuted,
      setMelodyMuted,
      setBassMuted,
      setCounterMelodyMuted,
      setDrumsMuted,
      previewNote,
    ],
  );

  return <PlaybackContext.Provider value={value}>{children}</PlaybackContext.Provider>;
}

export function usePlayback(): PlaybackContextValue {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error('usePlayback must be used within PlaybackProvider');
  return ctx;
}
