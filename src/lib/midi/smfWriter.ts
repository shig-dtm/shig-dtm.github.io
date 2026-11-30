// ============================================================================
// Standard MIDI File (SMF Format 1) バイナリ書き出しエンジン
// 外部MIDIライブラリは使用せず、Uint8Array/配列操作のみでバイト列を直接構築する。
// ============================================================================

import type { MidiNoteEvent, TimeSignature } from '../../types';
import { TICKS_PER_QUARTER_NOTE } from '../../types';
import { encodeVariableLengthQuantity } from './vlq';

const MIDI_CHANNEL_ACCOMPANIMENT = 0;
const MIDI_CHANNEL_MELODY = 1;

const STATUS_NOTE_OFF = 0x80;
const STATUS_NOTE_ON = 0x90;

const META_EVENT_PREFIX = 0xff;
const META_TYPE_TEMPO = 0x51;
const META_TYPE_TIME_SIGNATURE = 0x58;
const META_TYPE_END_OF_TRACK = 0x2f;

const DEFAULT_MIDI_CLOCKS_PER_METRONOME_CLICK = 24;
const DEFAULT_NOTATED_32ND_NOTES_PER_QUARTER = 8;

export interface BuildStandardMidiFileInput {
  accompanimentNotes: MidiNoteEvent[];
  melodyNotes: MidiNoteEvent[];
  bpm: number;
  timeSignature: TimeSignature;
}

// ---------------------------------------------------------------------------
// バイト列ユーティリティ
// ---------------------------------------------------------------------------

function stringToBytes(text: string): number[] {
  const bytes: number[] = [];
  for (let i = 0; i < text.length; i++) {
    bytes.push(text.charCodeAt(i) & 0xff);
  }
  return bytes;
}

function uint32BigEndian(value: number): number[] {
  return [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function uint16BigEndian(value: number): number[] {
  return [(value >>> 8) & 0xff, value & 0xff];
}

function uint24BigEndian(value: number): number[] {
  return [(value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

/**
 * "MTrk" + ボディ長(4byte BE) + ボディ からなるトラックチャンクを構築する。
 */
function buildTrackChunk(trackBodyBytes: number[]): number[] {
  return [...stringToBytes('MTrk'), ...uint32BigEndian(trackBodyBytes.length), ...trackBodyBytes];
}

// ---------------------------------------------------------------------------
// コンダクタートラック（テンポ・拍子メタイベント専用）
// ---------------------------------------------------------------------------

/**
 * 拍子の分母(4, 8, 16...)をSMFのdenominator指数（2の何乗か）に変換する。
 * 例: 4分音符(denominator=4) -> 2 (2^2=4)
 */
function timeSignatureDenominatorToExponent(denominator: number): number {
  const exponent = Math.round(Math.log2(denominator));
  if (2 ** exponent !== denominator) {
    throw new RangeError(
      `timeSignatureDenominatorToExponent: denominator must be a power of two, got ${denominator}`,
    );
  }
  return exponent;
}

function buildConductorTrack(bpm: number, timeSignature: TimeSignature): number[] {
  const trackBodyBytes: number[] = [];

  // --- テンポメタイベント: FF 51 03 <microseconds per quarter note (3 byte BE)> ---
  const microsecondsPerQuarterNote = Math.round(60000000 / bpm);
  trackBodyBytes.push(
    ...encodeVariableLengthQuantity(0), // デルタタイム0
    META_EVENT_PREFIX,
    META_TYPE_TEMPO,
    0x03,
    ...uint24BigEndian(microsecondsPerQuarterNote),
  );

  // --- 拍子メタイベント: FF 58 04 <numerator> <denominator指数> <MIDIクロック/クリック> <32分音符数/4分音符> ---
  const denominatorExponent = timeSignatureDenominatorToExponent(timeSignature.denominator);
  trackBodyBytes.push(
    ...encodeVariableLengthQuantity(0), // デルタタイム0
    META_EVENT_PREFIX,
    META_TYPE_TIME_SIGNATURE,
    0x04,
    timeSignature.numerator & 0xff,
    denominatorExponent & 0xff,
    DEFAULT_MIDI_CLOCKS_PER_METRONOME_CLICK,
    DEFAULT_NOTATED_32ND_NOTES_PER_QUARTER,
  );

  // --- End of Track ---
  trackBodyBytes.push(...encodeVariableLengthQuantity(0), META_EVENT_PREFIX, META_TYPE_END_OF_TRACK, 0x00);

  return trackBodyBytes;
}

// ---------------------------------------------------------------------------
// ノートトラック（伴奏・メロディ共通のヘルパー）
// ---------------------------------------------------------------------------

interface AbsoluteTickEvent {
  absoluteTick: number;
  /** 同時刻イベントのソート順を安定させるための優先度。小さいほど先に処理される。 */
  sortPriority: number;
  statusAndData: number[];
}

const SORT_PRIORITY_NOTE_OFF = 0;
const SORT_PRIORITY_NOTE_ON = 1;

/**
 * MidiNoteEvent配列をMIDIチャンネル付きのトラックボディバイト列に変換する。
 * Note On/Note Offを絶対tickのイベントリストに展開し、絶対tick順（同時刻ならNote Off優先）
 * にソートしてからデルタタイム方式に変換する。
 */
function buildNoteTrack(notes: MidiNoteEvent[], midiChannel: number): number[] {
  const absoluteTickEvents: AbsoluteTickEvent[] = [];

  for (const note of notes) {
    absoluteTickEvents.push({
      absoluteTick: note.startTick,
      sortPriority: SORT_PRIORITY_NOTE_ON,
      statusAndData: [STATUS_NOTE_ON | midiChannel, note.pitch & 0x7f, note.velocity & 0x7f],
    });
    absoluteTickEvents.push({
      absoluteTick: note.startTick + note.durationTicks,
      sortPriority: SORT_PRIORITY_NOTE_OFF,
      statusAndData: [STATUS_NOTE_OFF | midiChannel, note.pitch & 0x7f, 0x00],
    });
  }

  // 絶対tick順にソート。同時刻ならNote Offを先に処理し、重なりによるハングノートを防ぐ。
  absoluteTickEvents.sort((a, b) => {
    if (a.absoluteTick !== b.absoluteTick) {
      return a.absoluteTick - b.absoluteTick;
    }
    return a.sortPriority - b.sortPriority;
  });

  const trackBodyBytes: number[] = [];
  let previousAbsoluteTick = 0;
  for (const event of absoluteTickEvents) {
    const deltaTime = event.absoluteTick - previousAbsoluteTick;
    trackBodyBytes.push(...encodeVariableLengthQuantity(deltaTime), ...event.statusAndData);
    previousAbsoluteTick = event.absoluteTick;
  }

  // --- End of Track ---
  trackBodyBytes.push(...encodeVariableLengthQuantity(0), META_EVENT_PREFIX, META_TYPE_END_OF_TRACK, 0x00);

  return trackBodyBytes;
}

// ---------------------------------------------------------------------------
// エントリーポイント
// ---------------------------------------------------------------------------

/**
 * SMF Format 1（3トラック: ①コンダクタートラック ②伴奏トラック ③メロディトラック）の
 * バイナリ全体を構築する。Division = TICKS_PER_QUARTER_NOTE(480)。
 */
export function buildStandardMidiFile(input: BuildStandardMidiFileInput): Uint8Array {
  const { accompanimentNotes, melodyNotes, bpm, timeSignature } = input;

  const FORMAT_TYPE = 1;
  const NUMBER_OF_TRACKS = 3;
  const DIVISION = TICKS_PER_QUARTER_NOTE;

  const headerChunkBytes: number[] = [
    ...stringToBytes('MThd'),
    ...uint32BigEndian(6),
    ...uint16BigEndian(FORMAT_TYPE),
    ...uint16BigEndian(NUMBER_OF_TRACKS),
    ...uint16BigEndian(DIVISION),
  ];

  const conductorTrackChunkBytes = buildTrackChunk(buildConductorTrack(bpm, timeSignature));
  const accompanimentTrackChunkBytes = buildTrackChunk(buildNoteTrack(accompanimentNotes, MIDI_CHANNEL_ACCOMPANIMENT));
  const melodyTrackChunkBytes = buildTrackChunk(buildNoteTrack(melodyNotes, MIDI_CHANNEL_MELODY));

  const allBytes: number[] = [
    ...headerChunkBytes,
    ...conductorTrackChunkBytes,
    ...accompanimentTrackChunkBytes,
    ...melodyTrackChunkBytes,
  ];

  return new Uint8Array(allBytes);
}
