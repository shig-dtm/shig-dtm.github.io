// ============================================================================
// Standard MIDI File (SMF Format 1) 複数セクション・マーカー対応書き出しエンジン
// 既存の src/lib/midi/smfWriter.ts は一切変更せず、同等のバイト列構築ロジックを
// このファイル内に自己完結で複製して実装する（外部MIDIライブラリは使用しない）。
// ============================================================================

import type { MidiNoteEvent, MidiTrackKind, ProjectSection, TimeSignature } from '../../types';
import { TICKS_PER_QUARTER_NOTE } from '../../types';
import { encodeVariableLengthQuantity } from './vlq';
import { totalTicksForMeasures } from '../theory/accompanimentGenerator';

// ---------------------------------------------------------------------------
// 定数
// ---------------------------------------------------------------------------

/** トラック種別ごとに固定割り当てるMIDIチャンネル。drumsはGM規格のドラムチャンネル(ch9/0始まりで9番目)に合わせる。 */
const TRACK_KIND_TO_MIDI_CHANNEL: Record<MidiTrackKind, number> = {
  accompaniment: 0,
  melody: 1,
  bass: 2,
  'counter-melody': 3,
  drums: 9,
};

/** トラックチャンクを出力する順序（存在する種別のみ実際に出力される）。 */
const TRACK_KIND_OUTPUT_ORDER: MidiTrackKind[] = ['accompaniment', 'melody', 'bass', 'counter-melody', 'drums'];

const STATUS_NOTE_OFF = 0x80;
const STATUS_NOTE_ON = 0x90;

const META_EVENT_PREFIX = 0xff;
const META_TYPE_TEMPO = 0x51;
const META_TYPE_TIME_SIGNATURE = 0x58;
const META_TYPE_MARKER = 0x06;
const META_TYPE_END_OF_TRACK = 0x2f;

const DEFAULT_MIDI_CLOCKS_PER_METRONOME_CLICK = 24;
const DEFAULT_NOTATED_32ND_NOTES_PER_QUARTER = 8;

// ---------------------------------------------------------------------------
// バイト列ユーティリティ（smfWriter.ts と同等のロジックをこのファイル内に複製）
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

/**
 * Markerメタイベント本体のバイト列を構築する: FF 06 <テキスト長(VLQ)> <テキストのUTF-8バイト列>
 */
function buildMarkerMetaEventBytes(markerText: string): number[] {
  const textBytes = Array.from(new TextEncoder().encode(markerText));
  return [META_EVENT_PREFIX, META_TYPE_MARKER, ...encodeVariableLengthQuantity(textBytes.length), ...textBytes];
}

// ---------------------------------------------------------------------------
// コンダクタートラック（テンポ・拍子・各セクション開始位置のMarker）
// ---------------------------------------------------------------------------

function buildConductorTrackWithMarkers(
  bpm: number,
  timeSignature: TimeSignature,
  sections: ProjectSection[],
  sectionStartTicks: number[],
): number[] {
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

  // --- 各セクション開始位置のMarkerメタイベント（絶対tick順=sections順に単調増加） ---
  // 1セクションのみの場合は区切りとしての意味が無いため、Markerは書き込まない。
  let previousAbsoluteTick = 0;
  const markerSectionCount = sections.length > 1 ? sections.length : 0;
  for (let index = 0; index < markerSectionCount; index += 1) {
    const sectionStartTick = sectionStartTicks[index];
    const deltaTime = sectionStartTick - previousAbsoluteTick;
    trackBodyBytes.push(...encodeVariableLengthQuantity(deltaTime), ...buildMarkerMetaEventBytes(sections[index].label));
    previousAbsoluteTick = sectionStartTick;
  }

  // --- End of Track ---
  trackBodyBytes.push(...encodeVariableLengthQuantity(0), META_EVENT_PREFIX, META_TYPE_END_OF_TRACK, 0x00);

  return trackBodyBytes;
}

// ---------------------------------------------------------------------------
// ノートトラック（smfWriter.ts の buildNoteTrack と同等のロジックをこのファイル内に複製）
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
 * MidiNoteEvent配列（startTickは絶対tick。呼び出し側でセクションオフセットを加算済み）を
 * MIDIチャンネル付きのトラックボディバイト列に変換する。
 */
function buildNoteTrackBytes(notes: MidiNoteEvent[], midiChannel: number): number[] {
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
// セクション開始位置（絶対tick）の算出
// ---------------------------------------------------------------------------

/**
 * 各セクションの開始絶対tickを、それ以前の全セクションの小節数合計から算出する。
 * sections[0] は常に tick 0 から開始する。
 */
function computeSectionStartTicks(sections: ProjectSection[], timeSignature: TimeSignature): number[] {
  const sectionStartTicks: number[] = [];
  let cumulativeMeasureCount = 0;
  for (const section of sections) {
    sectionStartTicks.push(totalTicksForMeasures(cumulativeMeasureCount, timeSignature));
    cumulativeMeasureCount += section.measureCount;
  }
  return sectionStartTicks;
}

// ---------------------------------------------------------------------------
// エントリーポイント
// ---------------------------------------------------------------------------

/**
 * 複数セクション（ProjectSection[]）からSMF Format 1のバイナリ全体を構築する。
 *
 * - コンダクタートラック: テンポ・拍子メタイベント + 各セクション開始位置のMarkerメタイベント
 *   （セクションが2つ以上ある場合のみ）。
 * - ノートトラック: MidiTrackKind（5種）ごとに、全セクションを通してノートが1つでも
 *   存在する場合のみ生成する（存在しない種別は出力しない）。
 * - 各セクションのノートのstartTick/durationTicksはセクション先頭からの相対tickなので、
 *   セクション開始の絶対tick分オフセットしてから結合する。
 *
 * Division = TICKS_PER_QUARTER_NOTE(480)。
 */
export function buildStandardMidiFileFromSections(
  sections: ProjectSection[],
  bpm: number,
  timeSignature: TimeSignature,
): Uint8Array {
  const FORMAT_TYPE = 1;
  const DIVISION = TICKS_PER_QUARTER_NOTE;

  const sectionStartTicks = computeSectionStartTicks(sections, timeSignature);

  // トラック種別ごとに全セクションのノートを絶対tickに変換して結合する。
  const noteTrackChunksBytes: number[][] = [];
  for (const trackKind of TRACK_KIND_OUTPUT_ORDER) {
    const combinedAbsoluteTickNotes: MidiNoteEvent[] = [];

    sections.forEach((section, sectionIndex) => {
      const notesForKind = section.tracks[trackKind];
      if (!notesForKind || notesForKind.length === 0) {
        return;
      }
      const sectionOffsetTick = sectionStartTicks[sectionIndex];
      for (const note of notesForKind) {
        combinedAbsoluteTickNotes.push({
          ...note,
          startTick: note.startTick + sectionOffsetTick,
        });
      }
    });

    if (combinedAbsoluteTickNotes.length > 0) {
      const midiChannel = TRACK_KIND_TO_MIDI_CHANNEL[trackKind];
      noteTrackChunksBytes.push(buildTrackChunk(buildNoteTrackBytes(combinedAbsoluteTickNotes, midiChannel)));
    }
  }

  const conductorTrackChunkBytes = buildTrackChunk(
    buildConductorTrackWithMarkers(bpm, timeSignature, sections, sectionStartTicks),
  );

  const numberOfTracks = 1 + noteTrackChunksBytes.length;

  const headerChunkBytes: number[] = [
    ...stringToBytes('MThd'),
    ...uint32BigEndian(6),
    ...uint16BigEndian(FORMAT_TYPE),
    ...uint16BigEndian(numberOfTracks),
    ...uint16BigEndian(DIVISION),
  ];

  const allBytes: number[] = [...headerChunkBytes, ...conductorTrackChunkBytes];
  for (const noteTrackChunkBytes of noteTrackChunksBytes) {
    allBytes.push(...noteTrackChunkBytes);
  }

  return new Uint8Array(allBytes);
}
