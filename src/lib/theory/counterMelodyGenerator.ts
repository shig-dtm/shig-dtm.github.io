// ============================================================================
// counterMelodyGenerator.ts
// メロディ（track: 'melody'）のノート配列を走査して「休符（空き区間）」を検出し、
// その区間に該当するコードのコードトーンを中心とした対旋律（オブリガート）の
// MidiNoteEvent配列を生成する。副作用無しの純粋関数のみで構成する。
// ============================================================================

import type { ChordDefinition, ChordEvent, MidiNoteEvent } from '../../types';
import { getChordAtTick } from './chordEvents';

/** 休符とみなす最小ギャップ（8分音符=240tick）。これ未満の隙間は対旋律を挿入しない。 */
const REST_THRESHOLD_TICKS = 240;

/** 対旋律に使うコードトーンをメロディより低い音域へ下げる基本オクターブ数。 */
const COUNTER_MELODY_OCTAVE_DOWN = 12;

/** 対旋律ノートのベロシティ（メロディより少し控えめ）。 */
const COUNTER_MELODY_VELOCITY_MIN = 65;
const COUNTER_MELODY_VELOCITY_MAX = 75;

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

function randomVelocity(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

/**
 * fromPitch〜toPitch（どちらの順序でも可）の間にある、コードのダイアトニック
 * スケール上の音（経過音候補）を1つ探す。見つからない場合はnull。
 * 中間点に最も近い候補を優先する。
 */
function findPassingTone(chord: ChordDefinition, fromPitch: number, toPitch: number): number | null {
  const low = Math.min(fromPitch, toPitch);
  const high = Math.max(fromPitch, toPitch);
  if (high - low <= 1) {
    return null; // 隙間が無く経過音を置く余地が無い
  }

  const scaleSet = new Set(chord.scalePitchClasses.map(normalizePitchClass));
  const candidates: number[] = [];
  for (let pitch = low + 1; pitch < high; pitch += 1) {
    if (scaleSet.has(normalizePitchClass(pitch))) {
      candidates.push(pitch);
    }
  }
  if (candidates.length === 0) {
    return null;
  }

  const midPoint = (low + high) / 2;
  candidates.sort((a, b) => Math.abs(a - midPoint) - Math.abs(b - midPoint));
  return candidates[0];
}

/** 配列の中から基準値に最も近い値を返す。配列が空の場合はnull。 */
function findClosest(values: number[], target: number): number | null {
  if (values.length === 0) {
    return null;
  }
  return values.reduce((closest, current) =>
    Math.abs(current - target) < Math.abs(closest - target) ? current : closest
  );
}

/**
 * 1つの休符区間を埋める対旋律フレーズ（1〜3音）を生成する。
 * コードトーン中心・メロディより低い音域・隙間に収まる音価で構成する。
 */
function buildFillerPhrase(
  chord: ChordDefinition,
  gapStartTick: number,
  gapDurationTicks: number,
  referencePitch: number
): MidiNoteEvent[] {
  // 次のメロディ音とのぶつかり回避のため、終端に少し余白（ブレス）を残す。
  const breathingRoom = Math.min(60, Math.floor(gapDurationTicks * 0.15));
  const usableTicks = gapDurationTicks - breathingRoom;
  if (usableTicks < REST_THRESHOLD_TICKS / 2) {
    return [];
  }

  const eighthNoteTicks = REST_THRESHOLD_TICKS; // 240tick
  const noteCount = Math.max(1, Math.min(3, Math.floor(usableTicks / eighthNoteTicks)));
  const durationEach = Math.floor(usableTicks / noteCount);

  const lowChordTones = [...chord.chordToneMidis]
    .map((pitch) => pitch - COUNTER_MELODY_OCTAVE_DOWN)
    .sort((a, b) => a - b);

  const lowReference = referencePitch - COUNTER_MELODY_OCTAVE_DOWN;
  const anchor = findClosest(lowChordTones, lowReference);
  if (anchor === null) {
    return [];
  }

  const otherTones = lowChordTones.filter((pitch) => pitch !== anchor);
  const secondary = findClosest(otherTones, lowReference) ?? anchor;

  let pitches: number[];
  if (noteCount === 1) {
    pitches = [anchor];
  } else if (noteCount === 2) {
    pitches = [anchor, secondary];
  } else {
    const passing = findPassingTone(chord, anchor, secondary);
    pitches = [anchor, passing ?? anchor, secondary];
  }

  const notes: MidiNoteEvent[] = [];
  for (let i = 0; i < pitches.length; i += 1) {
    notes.push({
      track: 'counter-melody',
      pitch: pitches[i],
      startTick: gapStartTick + i * durationEach,
      durationTicks: Math.max(1, Math.round(durationEach * 0.9)),
      velocity: randomVelocity(COUNTER_MELODY_VELOCITY_MIN, COUNTER_MELODY_VELOCITY_MAX),
    });
  }
  return notes;
}

/**
 * メロディの休符（空き区間）を検出し、その区間に実際に鳴っているChordEventの
 * コードトーンを使って対旋律（オブリガート）のMidiNoteEvent配列を生成する。
 * 「小節番号インデックス参照」ではなくgetChordAtTickで対象コードを特定するため、
 * 1小節1コードに限らず動きあり（2拍チェンジ）・シンコペーションのChordEvent[]にも対応する。
 *
 * - melodyNotesが空の場合は空配列を返す（埋めるべき休符の基準が無いため）。
 * - 隣接するメロディノート間のギャップがREST_THRESHOLD_TICKS以上の場合のみ
 *   その区間を埋めるフレーズを生成する。
 */
export function generateCounterMelody(melodyNotes: MidiNoteEvent[], chordEvents: ChordEvent[]): MidiNoteEvent[] {
  if (melodyNotes.length === 0) {
    return [];
  }

  const sortedMelody = [...melodyNotes].sort((a, b) => a.startTick - b.startTick);

  const result: MidiNoteEvent[] = [];

  for (let i = 0; i < sortedMelody.length - 1; i += 1) {
    const current = sortedMelody[i];
    const next = sortedMelody[i + 1];

    const gapStartTick = current.startTick + current.durationTicks;
    const gapEndTick = next.startTick;
    const gapDurationTicks = gapEndTick - gapStartTick;

    if (gapDurationTicks < REST_THRESHOLD_TICKS) {
      continue; // 十分な長さの休符ではない
    }

    const chord = getChordAtTick(chordEvents, gapStartTick)?.chord;
    if (!chord) {
      continue; // 対応するコードが見つからない区間は何もしない
    }

    const referencePitch = Math.round((current.pitch + next.pitch) / 2);
    result.push(...buildFillerPhrase(chord, gapStartTick, gapDurationTicks, referencePitch));
  }

  return result;
}
