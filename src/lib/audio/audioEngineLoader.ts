// ============================================================================
// audioEngineLoader.ts
// Tone.js（とそれを使う synthEngine.ts）を動的 import で遅延読み込みするローダー。
//
// 目的: Tone.js（gzip で約60kB）を初期バンドル・初期 modulepreload から外し、初回表示を軽くする。
//
// 【iOS Safari の音が鳴らなくなる罠への対策】
// iOS Safari は AudioContext の resume() がユーザー操作ハンドラ内で「同期的に」呼ばれないと
// 解錠しない。再生ボタンのハンドラで `await import('tone')` してから Tone.start() すると無音になる。
// そこで `unlockAudioInGesture()` は await を一切挟まずに次のどちらかを行う。
//   - Tone.js 読み込み済み: その場で Tone.start()（＝Tone の AudioContext の resume）+ 無音再生
//   - 未読み込み: その場でネイティブ AudioContext を生成して resume + 無音再生し、
//     読み込み完了時に Tone.setContext() でその「解錠済みの」AudioContext を Tone に使わせる
// どちらの場合も、PlaybackEngine（＝Tone のシンセ群）は「Tone が最終的に使う AudioContext が
// 確定した後」に生成されるため、シンセが別の（未解錠の）AudioContext に繋がることはない。
// ============================================================================

import { createNativeAudioContext, resumeInGesture } from './audioUnlock';
import type { PlaybackEngine } from './synthEngine';

/** 動的 import される synthEngine モジュールのうち、ローダーが使う部分。 */
export interface AudioEngineModule {
  PlaybackEngine: new () => PlaybackEngine;
  /** ユーザー操作で解錠済みのネイティブ AudioContext を Tone.js のグローバルコンテキストにする。 */
  adoptAudioContext(ctx: AudioContext): void;
  /** ユーザー操作ハンドラ内から同期的に呼び、Tone.js の AudioContext を起こす。 */
  startAudioContextInGesture(): void;
}

export interface AudioEngineLoader {
  /** モジュールを読み込む（何度呼んでも同じ Promise を返す。失敗時は次回呼び出しで再試行）。 */
  load(): Promise<AudioEngineModule>;
  /** 読み込み済みならモジュールを返す（同期）。未読み込みなら null。 */
  getLoaded(): AudioEngineModule | null;
  /** 読み込み完了時（読み込み済みなら即時）にコールバックする。戻り値で購読解除。読み込みは開始しない。 */
  onLoaded(callback: (mod: AudioEngineModule) => void): () => void;
  /**
   * ユーザー操作（click / keydown / pointerdown 等）のハンドラ内から await を挟まずに呼ぶこと。
   * AudioContext を同期的に生成/resume して解錠し、未読み込みなら読み込みも開始する。
   */
  unlockAudioInGesture(): void;
}

export function createAudioEngineLoader(importer: () => Promise<AudioEngineModule>): AudioEngineLoader {
  let loaded: AudioEngineModule | null = null;
  let loadPromise: Promise<AudioEngineModule> | null = null;
  /** Tone.js 読み込み前のユーザー操作で生成・解錠したネイティブ AudioContext。 */
  let gestureContext: AudioContext | null = null;
  const listeners = new Set<(mod: AudioEngineModule) => void>();

  function load(): Promise<AudioEngineModule> {
    if (loadPromise) return loadPromise;
    loadPromise = importer().then(
      (mod) => {
        // シンセ（PlaybackEngine）が1つも作られていないこの時点で、解錠済みのコンテキストを渡す。
        if (gestureContext) mod.adoptAudioContext(gestureContext);
        loaded = mod;
        for (const listener of [...listeners]) listener(mod);
        listeners.clear();
        return mod;
      },
      (error: unknown) => {
        // ネットワーク断などで失敗した場合は、次の操作で再試行できるようにする。
        loadPromise = null;
        throw error;
      },
    );
    return loadPromise;
  }

  function onLoaded(callback: (mod: AudioEngineModule) => void): () => void {
    if (loaded) {
      callback(loaded);
      return () => {};
    }
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
    };
  }

  function unlockAudioInGesture(): void {
    if (loaded) {
      loaded.startAudioContextInGesture();
      return;
    }
    if (!gestureContext) gestureContext = createNativeAudioContext();
    if (gestureContext) resumeInGesture(gestureContext);
    void load().catch(() => {});
  }

  return {
    load,
    getLoaded: () => loaded,
    onLoaded,
    unlockAudioInGesture,
  };
}

/** アプリ全体で共有するローダー（Tone.js を含む synthEngine を別チャンクとして読み込む）。 */
export const audioEngineLoader = createAudioEngineLoader(() => import('./synthEngine'));

/** アイドル時の先読みを待つ最大時間（ms）。 */
const PREFETCH_IDLE_TIMEOUT_MS = 2000;
/** requestIdleCallback が無いブラウザ（Safari 等）での先読み開始までの遅延（ms）。 */
const PREFETCH_FALLBACK_DELAY_MS = 800;
const PREFETCH_TRIGGER_EVENTS = ['pointerdown', 'touchstart', 'keydown'] as const;

/**
 * 初回描画後に Tone.js の先読みを予約する。アイドル時（または短い遅延後）か、
 * 画面のどこかを最初に触った/キーを押した時点のどちらか早い方で読み込みを開始する。
 * 再生ボタンを押す頃にはたいてい読み込み済みになっている。戻り値で予約を解除する。
 */
export function scheduleAudioEnginePrefetch(loader: AudioEngineLoader = audioEngineLoader): () => void {
  if (typeof window === 'undefined') return () => {};
  let done = false;
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  const cleanup = () => {
    done = true;
    if (idleId !== null) w.cancelIdleCallback?.(idleId);
    if (timeoutId !== null) window.clearTimeout(timeoutId);
    for (const type of PREFETCH_TRIGGER_EVENTS) window.removeEventListener(type, start, true);
  };
  const start = () => {
    if (done) return;
    cleanup();
    void loader.load().catch(() => {});
  };

  let idleId: number | null = null;
  let timeoutId: number | null = null;
  if (w.requestIdleCallback) {
    idleId = w.requestIdleCallback(start, { timeout: PREFETCH_IDLE_TIMEOUT_MS });
  } else {
    timeoutId = window.setTimeout(start, PREFETCH_FALLBACK_DELAY_MS);
  }
  for (const type of PREFETCH_TRIGGER_EVENTS) {
    window.addEventListener(type, start, { capture: true, passive: true });
  }
  return cleanup;
}
