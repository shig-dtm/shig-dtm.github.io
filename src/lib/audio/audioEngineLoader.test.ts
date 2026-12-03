import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAudioEngineLoader, scheduleAudioEnginePrefetch, type AudioEngineModule } from './audioEngineLoader';
import { playSilentBuffer, resumeInGesture } from './audioUnlock';

/** ネイティブ AudioContext のモック。生成・resume・無音再生の呼び出しを記録する。 */
class MockAudioContext {
  static instances: MockAudioContext[] = [];
  state: AudioContextState = 'suspended';
  destination = { kind: 'destination' };
  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });
  sourceStarts = 0;
  createBuffer = vi.fn(() => ({ kind: 'buffer' }));
  createBufferSource = vi.fn(() => ({
    buffer: null as unknown,
    connect: vi.fn(),
    start: vi.fn(() => {
      this.sourceStarts += 1;
    }),
  }));
  constructor() {
    MockAudioContext.instances.push(this);
  }
}

function createMockModule(): AudioEngineModule & {
  adoptAudioContext: ReturnType<typeof vi.fn>;
  startAudioContextInGesture: ReturnType<typeof vi.fn>;
} {
  return {
    PlaybackEngine: vi.fn() as unknown as AudioEngineModule['PlaybackEngine'],
    adoptAudioContext: vi.fn(),
    startAudioContextInGesture: vi.fn(),
  };
}

/** resolve を外から呼べる Promise。 */
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeEach(() => {
  MockAudioContext.instances = [];
  vi.stubGlobal('AudioContext', MockAudioContext);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('createAudioEngineLoader', () => {
  it('load() は何度呼んでも同じ Promise を返し、import は1回だけ行う', async () => {
    const mod = createMockModule();
    const importer = vi.fn(() => Promise.resolve(mod));
    const loader = createAudioEngineLoader(importer);

    const first = loader.load();
    const second = loader.load();
    expect(first).toBe(second);
    expect(await first).toBe(mod);
    expect(loader.load()).toBe(first);
    expect(importer).toHaveBeenCalledTimes(1);
    expect(loader.getLoaded()).toBe(mod);
  });

  it('読み込み失敗後は再試行できる', async () => {
    const mod = createMockModule();
    const importer = vi.fn().mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(mod);
    const loader = createAudioEngineLoader(importer);

    await expect(loader.load()).rejects.toThrow('network');
    expect(loader.getLoaded()).toBeNull();
    await expect(loader.load()).resolves.toBe(mod);
    expect(importer).toHaveBeenCalledTimes(2);
  });

  it('未読み込み時の unlockAudioInGesture は同期的に AudioContext を生成・resume し無音を鳴らす', () => {
    const pending = deferred<AudioEngineModule>();
    const importer = vi.fn(() => pending.promise);
    const loader = createAudioEngineLoader(importer);

    loader.unlockAudioInGesture();

    // await を挟まずに（同じコールスタック内で）生成・resume・無音再生まで終わっていること。
    expect(MockAudioContext.instances).toHaveLength(1);
    const ctx = MockAudioContext.instances[0];
    expect(ctx.resume).toHaveBeenCalledTimes(1);
    expect(ctx.sourceStarts).toBe(1);
    // 読み込みも開始される。
    expect(importer).toHaveBeenCalledTimes(1);
  });

  it('読み込み前に解錠したコンテキストを、エンジン生成（onLoaded）より前に Tone へ渡す', async () => {
    const mod = createMockModule();
    const pending = deferred<AudioEngineModule>();
    const loader = createAudioEngineLoader(() => pending.promise);
    const order: string[] = [];
    mod.adoptAudioContext.mockImplementation(() => order.push('adopt'));
    loader.onLoaded(() => order.push('onLoaded'));

    loader.unlockAudioInGesture();
    loader.unlockAudioInGesture(); // 2回目以降は同じコンテキストを使い回す
    expect(MockAudioContext.instances).toHaveLength(1);

    pending.resolve(mod);
    await loader.load();

    expect(mod.adoptAudioContext).toHaveBeenCalledTimes(1);
    expect(mod.adoptAudioContext).toHaveBeenCalledWith(MockAudioContext.instances[0]);
    expect(order).toEqual(['adopt', 'onLoaded']);
  });

  it('読み込み済みなら Tone 側の解錠を同期的に呼び、ネイティブ AudioContext は作らない', async () => {
    const mod = createMockModule();
    const loader = createAudioEngineLoader(() => Promise.resolve(mod));
    await loader.load();

    loader.unlockAudioInGesture();

    expect(mod.startAudioContextInGesture).toHaveBeenCalledTimes(1);
    expect(MockAudioContext.instances).toHaveLength(0);
    expect(mod.adoptAudioContext).not.toHaveBeenCalled();
  });

  it('onLoaded は読み込み済みなら即時に呼ばれ、解除後は呼ばれない', async () => {
    const mod = createMockModule();
    const pending = deferred<AudioEngineModule>();
    const loader = createAudioEngineLoader(() => pending.promise);
    const removed = vi.fn();
    const kept = vi.fn();
    const unsubscribe = loader.onLoaded(removed);
    loader.onLoaded(kept);
    unsubscribe();

    pending.resolve(mod);
    await loader.load();
    expect(removed).not.toHaveBeenCalled();
    expect(kept).toHaveBeenCalledWith(mod);

    const late = vi.fn();
    loader.onLoaded(late);
    expect(late).toHaveBeenCalledWith(mod);
  });

  it('Web Audio 非対応環境でも unlockAudioInGesture は例外を投げない', () => {
    vi.stubGlobal('AudioContext', undefined);
    const loader = createAudioEngineLoader(() => new Promise<AudioEngineModule>(() => {}));
    expect(() => loader.unlockAudioInGesture()).not.toThrow();
  });
});

describe('audioUnlock', () => {
  it('resumeInGesture は実行中のコンテキストには resume を呼ばないが無音再生は行う', () => {
    const ctx = new MockAudioContext();
    ctx.state = 'running';
    resumeInGesture(ctx as unknown as AudioContext);
    expect(ctx.resume).not.toHaveBeenCalled();
    expect(ctx.sourceStarts).toBe(1);
  });

  it('playSilentBuffer は失敗しても例外を投げない', () => {
    const ctx = new MockAudioContext();
    ctx.createBuffer.mockImplementation(() => {
      throw new Error('unsupported');
    });
    expect(() => playSilentBuffer(ctx)).not.toThrow();
  });
});

describe('scheduleAudioEnginePrefetch', () => {
  it('初回の pointerdown で読み込みを開始し、以後は二重に開始しない', () => {
    vi.useFakeTimers();
    const load = vi.fn(() => Promise.resolve(createMockModule()));
    const loader = createAudioEngineLoader(load);
    const cancel = scheduleAudioEnginePrefetch(loader);

    expect(load).not.toHaveBeenCalled();
    window.dispatchEvent(new Event('pointerdown'));
    expect(load).toHaveBeenCalledTimes(1);
    window.dispatchEvent(new Event('pointerdown'));
    vi.runAllTimers();
    expect(load).toHaveBeenCalledTimes(1);
    cancel();
  });

  it('操作が無くてもアイドル時（タイマー）に読み込みを開始し、解除後は開始しない', () => {
    vi.useFakeTimers();
    const load = vi.fn(() => Promise.resolve(createMockModule()));
    scheduleAudioEnginePrefetch(createAudioEngineLoader(load));
    vi.runAllTimers();
    expect(load).toHaveBeenCalledTimes(1);

    const load2 = vi.fn(() => Promise.resolve(createMockModule()));
    const cancel = scheduleAudioEnginePrefetch(createAudioEngineLoader(load2));
    cancel();
    vi.runAllTimers();
    window.dispatchEvent(new Event('pointerdown'));
    expect(load2).not.toHaveBeenCalled();
  });
});
