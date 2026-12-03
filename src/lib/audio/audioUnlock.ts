// ============================================================================
// audioUnlock.ts
// Tone.js に依存しない「AudioContext の解錠（アンロック）」ヘルパー。
//
// iOS Safari は、AudioContext の生成/resume() がユーザー操作（タップ・クリック・キー入力）の
// イベントハンドラ内で「同期的に」行われた場合にしか音を出させない。ハンドラ内で
// `await import('tone')` などを挟むと、その後の resume() はユーザー操作扱いにならず無音になる。
// このモジュールは初期バンドルに含まれる小さなコードだけで、ハンドラ内で同期的に
// ネイティブ AudioContext を作って resume() し、1サンプルの無音を鳴らして解錠する。
// ============================================================================

type AudioContextConstructor = new () => AudioContext;

/** 無音再生に必要な最小限のインターフェース（ネイティブ／Tone.js 内部のどちらの AudioContext でも満たす）。 */
export interface SilentBufferTarget {
  createBuffer(numberOfChannels: number, length: number, sampleRate: number): unknown;
  createBufferSource(): {
    buffer: unknown;
    connect(destination: never): unknown;
    start(when?: number): void;
  };
  readonly destination: unknown;
}

/** ネイティブ AudioContext のコンストラクタを返す（古い Safari 向けに webkitAudioContext へフォールバック）。 */
function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { AudioContext?: AudioContextConstructor; webkitAudioContext?: AudioContextConstructor };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/** ネイティブ AudioContext を生成する。Web Audio 非対応環境では null。 */
export function createNativeAudioContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

/**
 * 1サンプルの無音バッファを即座に再生する。
 * 古い iOS Safari では resume() だけでは解錠されず、ユーザー操作中に何かを start() する
 * 必要があったため、その対策として併用する（無害で一瞬で終わる）。
 */
export function playSilentBuffer(ctx: SilentBufferTarget): void {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination as never);
    source.start(0);
  } catch {
    // 無音再生は保険なので、失敗しても解錠処理全体は止めない。
  }
}

/**
 * 渡された AudioContext をユーザー操作の同期処理の中で起こす（resume + 無音再生）。
 * resume() の Promise は待たない（待つ必要はなく、呼び出し自体が同期的に行われることが重要）。
 */
export function resumeInGesture(ctx: AudioContext): void {
  if (ctx.state !== 'running') {
    try {
      void ctx.resume().catch(() => {});
    } catch {
      // 古い実装で resume() が Promise を返さない／例外を投げる場合も握りつぶす。
    }
  }
  playSilentBuffer(ctx);
}
