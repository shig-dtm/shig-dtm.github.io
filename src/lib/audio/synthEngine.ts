// ============================================================================
// synthEngine.ts
// Tone.js を使ったブラウザ内プレビュー再生エンジン。
//
// 【重要】ブラウザの自動再生制限について
// ブラウザはユーザーの明示的な操作（クリック等）を経ないと AudioContext を
// 開始させない（自動再生制限）。そのため、このモジュールの `PlaybackEngine` は
// コンストラクタの時点では一切音を出す準備（AudioContext の resume）を行わない。
// 再生ボタンのクリックハンドラなど「ユーザー操作に起因するイベントハンドラの
// 中」から必ず `await engine.ensureAudioContextStarted()` を呼び出した後でなければ
// 実際には音が出ない設計になっている。これを呼ばずに `play()` や `previewNote()`
// を呼んでも、ブラウザによっては無音のままになる点に注意。
//
// このモジュールは Tone.js ごと動的 import される（audioEngineLoader.ts 経由）。
// 初期バンドルから直接 import しないこと（Tone.js が初期ロードに戻ってしまう）。
// ============================================================================

import * as Tone from 'tone';
import {
  GM_CLOSED_HIHAT,
  GM_CRASH,
  GM_KICK,
  GM_SNARE,
  TICKS_PER_QUARTER_NOTE,
  type MidiNoteEvent,
  type MidiTrackKind,
  type TimeSignature,
} from '../../types';
import { playSilentBuffer, type SilentBufferTarget } from './audioUnlock';

/** -Infinity 相当のミュート音量（dB）。Tone.js の volume.value に設定するとほぼ無音になる。 */
const MUTE_VOLUME_DB = -Infinity;

/** ミュート解除時に戻す基準音量（dB）。既定は 0dB（無加工）。 */
const DEFAULT_VOLUME_DB = 0;

/** ピアノロール試聴（previewNote）のデフォルト再生時間（秒）。 */
const DEFAULT_PREVIEW_DURATION_SEC = 0.3;

/** onPositionChange の監視間隔（この分解能で再生ヘッド位置を通知する）。 */
const POSITION_WATCH_INTERVAL = '16n';

/**
 * ユーザー操作で解錠済みのネイティブ AudioContext を Tone.js のグローバルコンテキストにする。
 * PlaybackEngine を1つも生成していない段階で呼ぶこと（既存のシンセは古いコンテキストに残るため）。
 * import 時に Tone.js が自動生成した（未解錠の）既定コンテキストは破棄する。
 */
export function adoptAudioContext(ctx: AudioContext): void {
  const previous = Tone.getContext();
  if (previous.rawContext === ctx) return;
  Tone.setContext(ctx);
  try {
    previous.dispose();
  } catch {
    // 既定コンテキストの破棄に失敗しても再生には影響しない。
  }
}

/**
 * ユーザー操作ハンドラ内から await を挟まずに呼び、Tone.js の AudioContext を同期的に起こす。
 * resume の完了は待たない（呼び出しが操作と同じコールスタック内で行われることが重要）。
 */
export function startAudioContextInGesture(): void {
  void Tone.start().catch(() => {});
  playSilentBuffer(Tone.getContext().rawContext as unknown as SilentBufferTarget);
}

export type MutableTrackKind = 'accompaniment' | 'melody' | 'bass' | 'counter-melody' | 'drums';

interface TrackVoice {
  synth: Tone.PolySynth<Tone.Synth> | Tone.Synth;
  panner: Tone.Panner;
  volumeBeforeMute: number;
  muted: boolean;
}

export class PlaybackEngine {
  private readonly voices: Record<Exclude<MutableTrackKind, 'drums'>, TrackVoice>;

  /** ドラム用の4ボイス（GMノート番号で振り分ける）。ミュートは4つまとめて1つのスイッチで扱う。 */
  private readonly kickSynth: Tone.MembraneSynth;
  private readonly snareSynth: Tone.NoiseSynth;
  private readonly hihatSynth: Tone.NoiseSynth;
  private readonly crashSynth: Tone.NoiseSynth;
  private readonly drumPanner: Tone.Panner;
  private drumVolumeBeforeMute = DEFAULT_VOLUME_DB;
  private drumMuted = false;

  /** `loadArrangement` で Transport にスケジュールしたノートイベントのID一覧（再読込時にクリアするため）。 */
  private scheduledNoteEventIds: number[] = [];

  /** `onPositionChange` で発行した scheduleRepeat の購読ID一覧（dispose時に一括解除するため）。 */
  private positionWatcherIds: Set<number> = new Set();

  constructor() {
    const accompanimentSynth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 0.2 },
    });
    const melodySynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.2, sustain: 0.6, release: 0.4 },
    });
    // ベース: サイン波中心の太い低音。アタックは少し遅めでウォームに。
    const bassSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.02, decay: 0.15, sustain: 0.5, release: 0.25 },
    });
    // 対旋律(オブリガート): メロディ・伴奏と聴き分けやすいノコギリ波系。
    const counterMelodySynth = new Tone.Synth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.015, decay: 0.15, sustain: 0.4, release: 0.3 },
    });

    this.voices = {
      accompaniment: {
        synth: accompanimentSynth,
        panner: new Tone.Panner(-0.15).toDestination(),
        volumeBeforeMute: DEFAULT_VOLUME_DB,
        muted: false,
      },
      melody: {
        synth: melodySynth,
        panner: new Tone.Panner(0.1).toDestination(),
        volumeBeforeMute: DEFAULT_VOLUME_DB,
        muted: false,
      },
      bass: {
        synth: bassSynth,
        panner: new Tone.Panner(0).toDestination(),
        volumeBeforeMute: DEFAULT_VOLUME_DB,
        muted: false,
      },
      'counter-melody': {
        synth: counterMelodySynth,
        panner: new Tone.Panner(0.3).toDestination(),
        volumeBeforeMute: DEFAULT_VOLUME_DB,
        muted: false,
      },
    };
    for (const voice of Object.values(this.voices)) {
      voice.synth.connect(voice.panner);
    }

    // --- ドラム（GMノート番号で振り分け） ---
    this.kickSynth = new Tone.MembraneSynth({
      pitchDecay: 0.04,
      octaves: 6,
      envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 },
    });
    this.snareSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.15, sustain: 0 },
    });
    this.hihatSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.04, sustain: 0 },
    });
    this.crashSynth = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.001, decay: 0.8, sustain: 0 },
    });
    this.drumPanner = new Tone.Panner(0).toDestination();
    this.kickSynth.connect(this.drumPanner);
    this.snareSynth.connect(this.drumPanner);
    this.hihatSynth.connect(this.drumPanner);
    this.crashSynth.connect(this.drumPanner);
  }

  /**
   * AudioContext を開始する。
   * ブラウザの自動再生制限により、再生ボタンのクリックなど
   * 「ユーザー操作イベントハンドラの中」から呼び出すこと。
   * これを呼ぶ前は音が出ない。
   */
  async ensureAudioContextStarted(): Promise<void> {
    await Tone.start();
  }

  /**
   * 全トラック種別のノートを Transport にスケジュールする。
   * 既存のスケジュール済みイベントは一度すべてクリアしてから登録し直す。
   * `tracks` に含まれない種別（キーが無い、または空配列）は単に何も鳴らさない。
   */
  loadArrangement(
    tracks: Partial<Record<MidiTrackKind, MidiNoteEvent[]>>,
    bpm: number,
    timeSignature: TimeSignature,
  ): void {
    const transport = Tone.getTransport();

    this.clearScheduledNotes();

    transport.bpm.value = bpm;
    transport.timeSignature = [timeSignature.numerator, timeSignature.denominator];

    const secondsPerQuarterNote = 60 / bpm;
    let loopEndSeconds = 0;

    const toSeconds = (ticks: number) => (ticks / TICKS_PER_QUARTER_NOTE) * secondsPerQuarterNote;

    const scheduleTonalNote = (note: MidiNoteEvent, voice: TrackVoice) => {
      const startSeconds = toSeconds(note.startTick);
      const durationSeconds = toSeconds(note.durationTicks);
      const frequencyHz = Tone.Frequency(note.pitch, 'midi').toFrequency();
      const normalizedVelocity = Math.min(1, Math.max(0, note.velocity / 127));

      const eventId = transport.schedule((time) => {
        voice.synth.triggerAttackRelease(frequencyHz, durationSeconds, time, normalizedVelocity);
      }, startSeconds);

      this.scheduledNoteEventIds.push(eventId);
      loopEndSeconds = Math.max(loopEndSeconds, startSeconds + durationSeconds);
    };

    const scheduleDrumNote = (note: MidiNoteEvent) => {
      const startSeconds = toSeconds(note.startTick);
      const normalizedVelocity = Math.min(1, Math.max(0, note.velocity / 127));

      const eventId = transport.schedule((time) => {
        if (note.pitch === GM_KICK) {
          this.kickSynth.triggerAttackRelease('C1', 0.3, time, normalizedVelocity);
        } else if (note.pitch === GM_SNARE) {
          this.snareSynth.triggerAttackRelease(0.15, time, normalizedVelocity);
        } else if (note.pitch === GM_CRASH) {
          this.crashSynth.triggerAttackRelease(0.8, time, normalizedVelocity);
        } else {
          // GM_CLOSED_HIHAT およびその他の打楽器ノートはハイハット扱いでまとめる。
          this.hihatSynth.triggerAttackRelease(0.05, time, normalizedVelocity);
        }
      }, startSeconds);

      this.scheduledNoteEventIds.push(eventId);
      loopEndSeconds = Math.max(loopEndSeconds, startSeconds + toSeconds(note.durationTicks));
    };

    for (const [kind, notes] of Object.entries(tracks) as [MidiTrackKind, MidiNoteEvent[] | undefined][]) {
      if (!notes) continue;
      if (kind === 'drums') {
        for (const note of notes) scheduleDrumNote(note);
      } else {
        const voice = this.voices[kind];
        for (const note of notes) scheduleTonalNote(note, voice);
      }
    }

    // ノートが無い場合でも loopEnd に 0 を設定すると Transport の挙動が不安定になるため、
    // 最低でも 1 小節分の長さを確保する。
    const minimumLoopEndSeconds = secondsPerQuarterNote * timeSignature.numerator;
    transport.loopEnd = Math.max(loopEndSeconds, minimumLoopEndSeconds);
  }

  /** Transport を再生する。 */
  play(): void {
    Tone.getTransport().start();
  }

  /** Transport を停止する（再生位置は先頭に戻らない。巻き戻す場合は別途 Transport.position を操作する）。 */
  stop(): void {
    Tone.getTransport().stop();
  }

  /** ループ再生の有効/無効を切り替える。 */
  setLoop(enabled: boolean): void {
    Tone.getTransport().loop = enabled;
  }

  /** トーン系パート（伴奏／メロディ／ベース／対旋律）のミュート状態を切り替える共通処理。 */
  private setVoiceMuted(kind: Exclude<MutableTrackKind, 'drums'>, muted: boolean): void {
    const voice = this.voices[kind];
    if (muted && !voice.muted) {
      voice.volumeBeforeMute = voice.synth.volume.value;
      voice.synth.volume.value = MUTE_VOLUME_DB;
    } else if (!muted && voice.muted) {
      voice.synth.volume.value = voice.volumeBeforeMute;
    }
    voice.muted = muted;
  }

  /** 伴奏パートのミュート状態を切り替える。 */
  setAccompanimentMuted(muted: boolean): void {
    this.setVoiceMuted('accompaniment', muted);
  }

  /** メロディパートのミュート状態を切り替える。 */
  setMelodyMuted(muted: boolean): void {
    this.setVoiceMuted('melody', muted);
  }

  /** ベースパートのミュート状態を切り替える（Phase B）。 */
  setBassMuted(muted: boolean): void {
    this.setVoiceMuted('bass', muted);
  }

  /** 対旋律（オブリガート）パートのミュート状態を切り替える（Phase B）。 */
  setCounterMelodyMuted(muted: boolean): void {
    this.setVoiceMuted('counter-melody', muted);
  }

  /** ドラムパートのミュート状態を切り替える（Phase B、4ボイスまとめて切り替え）。 */
  setDrumsMuted(muted: boolean): void {
    const synths = [this.kickSynth, this.snareSynth, this.hihatSynth, this.crashSynth];
    const targetVolume = muted ? MUTE_VOLUME_DB : this.drumVolumeBeforeMute;
    if (muted && !this.drumMuted) {
      this.drumVolumeBeforeMute = this.kickSynth.volume.value;
    }
    for (const synth of synths) {
      synth.volume.value = targetVolume;
    }
    this.drumMuted = muted;
  }

  /**
   * ピアノロールのクリック試聴用。Transport の再生状態に関わらず、
   * `Tone.now()` を基準に即時単音を鳴らす。
   */
  previewNote(midiPitch: number, durationSec: number = DEFAULT_PREVIEW_DURATION_SEC): void {
    const frequencyHz = Tone.Frequency(midiPitch, 'midi').toFrequency();
    this.voices.melody.synth.triggerAttackRelease(frequencyHz, durationSec, Tone.now());
  }

  /**
   * 再生ヘッドの位置を一定間隔（16分音符ごと）で通知する。
   * 戻り値の関数を呼ぶと購読を解除できる。
   * @param callback 現在位置を MidiNoteEvent.startTick と同じ単位（4分音符=480tick）で受け取る。
   */
  onPositionChange(callback: (currentTick: number) => void): () => void {
    const transport = Tone.getTransport();

    const watcherId = transport.scheduleRepeat((time) => {
      const transportTicksAtTime = transport.getTicksAtTime(time);
      const currentTick = Math.round((transportTicksAtTime / transport.PPQ) * TICKS_PER_QUARTER_NOTE);
      // UI更新は描画フレームに同期させて呼び出す。
      Tone.getDraw().schedule(() => {
        callback(currentTick);
      }, time);
    }, POSITION_WATCH_INTERVAL);

    this.positionWatcherIds.add(watcherId);

    return () => {
      transport.clear(watcherId);
      this.positionWatcherIds.delete(watcherId);
    };
  }

  /** `loadArrangement` でスケジュールしたノートイベントのみをクリアする（位置監視の購読は維持する）。 */
  private clearScheduledNotes(): void {
    const transport = Tone.getTransport();
    for (const eventId of this.scheduledNoteEventIds) {
      transport.clear(eventId);
    }
    this.scheduledNoteEventIds = [];
  }

  /** シンセ・スケジュール済みイベントをすべて破棄してリソースを解放する。 */
  dispose(): void {
    const transport = Tone.getTransport();

    this.clearScheduledNotes();

    for (const watcherId of this.positionWatcherIds) {
      transport.clear(watcherId);
    }
    this.positionWatcherIds.clear();

    transport.stop();

    for (const voice of Object.values(this.voices)) {
      voice.synth.dispose();
      voice.panner.dispose();
    }
    this.kickSynth.dispose();
    this.snareSynth.dispose();
    this.hihatSynth.dispose();
    this.crashSynth.dispose();
    this.drumPanner.dispose();
  }
}
