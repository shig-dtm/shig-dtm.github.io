// ============================================================================
// PlaybackContext.tsx
// 再生系の状態（再生中フラグ・ループ・各トラックミュート・プレイヘッド位置）と
// Tone.jsベースの PlaybackEngine 制御を ProjectContext から分離したコンテキスト。
// Tone.js は遅延読み込みされる（src/lib/audio/audioEngineLoader.ts）。
//
// currentPlayheadTick は再生中100ms間隔で更新され続けるため、これをProjectContextに
// 同居させたままだと「コード進行やメロディしか見ていないコンポーネント」まで
// 再生のたびに再レンダリングされてしまっていた。再生に無関係な画面（辞典タブ等）が
// 再生中も不要に再レンダリングされないよう、独立したコンテキストに切り出す。
// ============================================================================

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { TimeSignature, MidiTrackKind, MidiNoteEvent } from '@/types';
import { audioEngineLoader, scheduleAudioEnginePrefetch, type PlaybackEngine } from '@/lib/audio';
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
  // PlaybackEngine は Tone.js の遅延読み込み完了後に生成されるため、生成をeffectの依存として
  // 検知できるよう state にも持つ（操作系のコールバックは常に engineRef を参照する）。
  const [engine, setEngine] = useState<PlaybackEngine | null>(null);
  // エンジン生成時（Tone.js の読み込み完了時）に、それまでの UI 上の状態をまとめて反映するため、
  // ループ・ミュートの最新値を ref にも保持する。
  const isLoopingRef = useRef(isLooping);
  const mutedRef = useRef({
    accompaniment: isAccompanimentMuted,
    melody: isMelodyMuted,
    bass: isBassMuted,
    counterMelody: isCounterMelodyMuted,
    drums: isDrumsMuted,
  });
  useEffect(() => {
    isLoopingRef.current = isLooping;
  }, [isLooping]);
  useEffect(() => {
    mutedRef.current = {
      accompaniment: isAccompanimentMuted,
      melody: isMelodyMuted,
      bass: isBassMuted,
      counterMelody: isCounterMelodyMuted,
      drums: isDrumsMuted,
    };
  }, [isAccompanimentMuted, isMelodyMuted, isBassMuted, isCounterMelodyMuted, isDrumsMuted]);
  // 読み込み完了直後に再生が始まる場合に備え、エンジン生成時点で現在のセクションを即座に
  // スケジュールできるよう、最新の楽曲データも ref に保持する。
  const tracks = currentSection.tracks as Partial<Record<MidiTrackKind, MidiNoteEvent[]>>;
  const arrangementRef = useRef({ tracks, bpm, timeSignature });
  arrangementRef.current = { tracks, bpm, timeSignature };
  /** 再生/停止の要求ごとに増える番号。Tone.js 読み込み待ちの間に停止された再生要求を取り消すために使う。 */
  const playRequestIdRef = useRef(0);

  // Tone.js（gzip 約60kB）は初期バンドルに含めず、初回描画後のアイドル時、または
  // 画面に最初に触れた時点で先読みする（audioEngineLoader.ts 参照）。
  useEffect(() => scheduleAudioEnginePrefetch(), []);

  // エンジンの生成〜破棄を1つのeffectにまとめ、Tone.js 読み込み完了時に生成・アンマウント時に破棄する。
  // React 18 StrictMode（開発時）はマウント→クリーンアップ→再マウントを模擬実行するため、
  // 「レンダー中にrefへ遅延生成して、別のeffectでdisposeする」実装だと、模擬アンマウントで
  // 一度disposeされた後、再マウント時に同じ（破棄済みの）インスタンスを使い回してしまい
  // 「Synth was already disposed」エラーになる。生成・破棄を同じeffect内で対にすることで、
  // 再マウントのたびに新しいインスタンスが作られるようにする。
  useEffect(() => {
    let created: PlaybackEngine | null = null;
    let unsubscribePosition: (() => void) | null = null;
    const unsubscribeLoaded = audioEngineLoader.onLoaded((mod) => {
      const newEngine = new mod.PlaybackEngine();
      created = newEngine;
      newEngine.setLoop(isLoopingRef.current);
      const muted = mutedRef.current;
      newEngine.setAccompanimentMuted(muted.accompaniment);
      newEngine.setMelodyMuted(muted.melody);
      newEngine.setBassMuted(muted.bass);
      newEngine.setCounterMelodyMuted(muted.counterMelody);
      newEngine.setDrumsMuted(muted.drums);
      const arrangement = arrangementRef.current;
      newEngine.loadArrangement(arrangement.tracks, arrangement.bpm, arrangement.timeSignature);
      unsubscribePosition = newEngine.onPositionChange((tick) => setCurrentPlayheadTick(tick));
      engineRef.current = newEngine;
      setEngine(newEngine);
    });
    return () => {
      unsubscribeLoaded();
      unsubscribePosition?.();
      created?.dispose();
      if (created && engineRef.current === created) engineRef.current = null;
      setEngine(null);
    };
  }, []);

  useEffect(() => {
    if (!engine) return;
    engine.loadArrangement(tracks, bpm, timeSignature);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, currentSection, bpm, timeSignature]);

  /**
   * エンジンを取得する。Tone.js が未読み込みなら読み込み完了まで待つ。
   * 読み込み完了時に onLoaded のコールバック（エンジン生成）が先に走るため、
   * load() の完了後には engineRef にエンジンが入っている。
   */
  const getEngine = useCallback(async (): Promise<PlaybackEngine | null> => {
    if (engineRef.current) return engineRef.current;
    await audioEngineLoader.load();
    return engineRef.current;
  }, []);

  const togglePlay = useCallback(async () => {
    // 【iOS Safari 対策】ここより前に await を置かないこと。ユーザー操作と同じコールスタック内で
    // AudioContext を解錠する必要がある（Tone.js 未読み込みでもネイティブ AudioContext で解錠する）。
    audioEngineLoader.unlockAudioInGesture();
    const requestId = ++playRequestIdRef.current;
    if (isPlaying) {
      engineRef.current?.stop();
      setIsPlaying(false);
      return;
    }
    // Tone.js の読み込み待ちの間も、ボタンは「再生中」表示にして押下を受け付けたことを示す。
    setIsPlaying(true);
    let readyEngine: PlaybackEngine | null;
    try {
      readyEngine = await getEngine();
      if (readyEngine) await readyEngine.ensureAudioContextStarted();
    } catch (error) {
      if (playRequestIdRef.current === requestId) setIsPlaying(false);
      throw error;
    }
    // 読み込み待ちの間に停止された（または再度押された）場合は再生しない。
    if (playRequestIdRef.current !== requestId) return;
    if (!readyEngine) {
      setIsPlaying(false);
      return;
    }
    readyEngine.play();
  }, [isPlaying, getEngine]);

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

  const previewNote = useCallback(
    async (midiPitch: number) => {
      // 【iOS Safari 対策】await より前に同期的に解錠する（togglePlay と同じ理由）。
      audioEngineLoader.unlockAudioInGesture();
      const engine = await getEngine();
      if (!engine) return;
      await engine.ensureAudioContextStarted();
      engine.previewNote(midiPitch);
    },
    [getEngine],
  );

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
