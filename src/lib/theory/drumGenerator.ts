// ============================================================================
// drumGenerator.ts
// 吹奏楽打楽器発想のドラム＆フィルインジェネレーター（純粋ロジックのみ）。
// パターンID・小節数・拍子・フィルイン有無から、'drums'トラックの
// MidiNoteEvent配列を生成する。
// ============================================================================

import type { MidiNoteEvent, TimeSignature } from '../../types';
import { GM_CLOSED_HIHAT, GM_CRASH, GM_KICK, GM_SNARE, TICKS_PER_QUARTER_NOTE } from '../../types';
import { totalTicksForMeasures } from './accompanimentGenerator';

// ---------------------------------------------------------------------------
// パターン定義
// ---------------------------------------------------------------------------

export type DrumPatternId = '8beat' | 'four-on-floor' | 'half-time';

export interface DrumPatternInfo {
  id: DrumPatternId;
  label: string;
  supplement: string; // 吹奏楽経験者向けの補足
}

export const DRUM_PATTERNS: DrumPatternInfo[] = [
  {
    id: '8beat',
    label: '8ビート',
    supplement:
      '8分音符のハイハット刻みに、2拍4拍のスネアを乗せる最も基本的なロックのリズム。吹奏楽の小太鼓パートの基本刻みに近い役割。',
  },
  {
    id: 'four-on-floor',
    label: '四つ打ち',
    supplement:
      '全拍にバスドラムを均等に踏み続けるダンスミュージック的なリズム。吹奏楽の大太鼓（バスドラム）が毎拍しっかり踏む行進曲の足取りに近い。',
  },
  {
    id: 'half-time',
    label: 'ハーフタイム',
    supplement:
      'テンポ感はそのままに、スネアを2拍目のみに置いて落ち着いた重さを出すリズム。ゆったりした吹奏楽の行進曲の中間部のような、半分の速さに感じる落ち着いた歩み。',
  },
];

// ---------------------------------------------------------------------------
// 内部ユーティリティ
// ---------------------------------------------------------------------------

const QUARTER_TICKS = TICKS_PER_QUARTER_NOTE; // 4分音符 = 480

const KICK_DURATION_TICKS = 100;
const SNARE_DURATION_TICKS = 100;
const HIHAT_DURATION_TICKS = 60;
const CRASH_DURATION_TICKS = 120;
const FILL_SNARE_DURATION_TICKS = 70;

/** 1拍（4分音符相当）あたりのティック数を拍子の分母から求める。 */
function beatTicksOf(timeSignature: TimeSignature): number {
  return (QUARTER_TICKS * 4) / timeSignature.denominator;
}

function pushNote(
  notes: MidiNoteEvent[],
  pitch: number,
  startTick: number,
  durationTicks: number,
  velocity: number
): void {
  notes.push({
    track: 'drums',
    pitch,
    startTick,
    durationTicks,
    velocity: Math.max(1, Math.min(127, Math.round(velocity))),
  });
}

/** 8ビート: 各拍にキック、2拍目・4拍目にスネア、8分音符でハイハット（拍頭強め・裏拍弱め）。 */
function generateEightBeatMeasure(
  measureStartTick: number,
  beatsPerMeasure: number,
  beatTicks: number
): MidiNoteEvent[] {
  const notes: MidiNoteEvent[] = [];
  const eighthTicks = beatTicks / 2;

  // 各拍の頭にキック。1拍目は強め、それ以外は中程度。
  for (let beat = 0; beat < beatsPerMeasure; beat += 1) {
    const velocity = beat === 0 ? 110 : 90;
    pushNote(notes, GM_KICK, measureStartTick + beat * beatTicks, KICK_DURATION_TICKS, velocity);
  }

  // 2拍目・4拍目（インデックス1, 3）にスネア。
  for (const beatIndex of [1, 3]) {
    if (beatIndex < beatsPerMeasure) {
      pushNote(notes, GM_SNARE, measureStartTick + beatIndex * beatTicks, SNARE_DURATION_TICKS, 105);
    }
  }

  // 8分音符ごとにハイハット。拍頭は強め、裏拍は弱めでノリを出す。
  const eighthCount = Math.floor((beatsPerMeasure * beatTicks) / eighthTicks);
  for (let step = 0; step < eighthCount; step += 1) {
    const isOnBeat = step % 2 === 0;
    const velocity = isOnBeat ? 95 : 65;
    pushNote(notes, GM_CLOSED_HIHAT, measureStartTick + step * eighthTicks, HIHAT_DURATION_TICKS, velocity);
  }

  return notes;
}

/** 四つ打ち: 全拍にキック（均等に強め）、8分音符でハイハット、2拍目・4拍目にスネア。 */
function generateFourOnFloorMeasure(
  measureStartTick: number,
  beatsPerMeasure: number,
  beatTicks: number
): MidiNoteEvent[] {
  const notes: MidiNoteEvent[] = [];
  const eighthTicks = beatTicks / 2;

  // 全拍に均等な強さでキック（四つ打ち特有の一定感）。
  for (let beat = 0; beat < beatsPerMeasure; beat += 1) {
    pushNote(notes, GM_KICK, measureStartTick + beat * beatTicks, KICK_DURATION_TICKS, 108);
  }

  // 2拍目・4拍目にスネア。
  for (const beatIndex of [1, 3]) {
    if (beatIndex < beatsPerMeasure) {
      pushNote(notes, GM_SNARE, measureStartTick + beatIndex * beatTicks, SNARE_DURATION_TICKS, 105);
    }
  }

  // 8分音符ごとに均一なハイハット（ダンスミュージック的な一定の刻み）。
  const eighthCount = Math.floor((beatsPerMeasure * beatTicks) / eighthTicks);
  for (let step = 0; step < eighthCount; step += 1) {
    pushNote(notes, GM_CLOSED_HIHAT, measureStartTick + step * eighthTicks, HIHAT_DURATION_TICKS, 80);
  }

  return notes;
}

/**
 * ハーフタイム: スネアは2拍目のみ（4拍目には置かない）、
 * キックは1拍目と3拍目の裏（3拍目から8分音符分後ろ）に控えめに、
 * ハイハットは4分音符刻みに間引く。
 */
function generateHalfTimeMeasure(
  measureStartTick: number,
  beatsPerMeasure: number,
  beatTicks: number
): MidiNoteEvent[] {
  const notes: MidiNoteEvent[] = [];
  const eighthTicks = beatTicks / 2;

  // 1拍目の頭にキック。
  pushNote(notes, GM_KICK, measureStartTick, KICK_DURATION_TICKS, 100);

  // 3拍目の裏（インデックス2の拍から8分音符分後ろ）に控えめなキック。
  if (beatsPerMeasure > 2) {
    pushNote(
      notes,
      GM_KICK,
      measureStartTick + 2 * beatTicks + eighthTicks,
      KICK_DURATION_TICKS,
      75
    );
  }

  // 2拍目のみにスネア（4拍目には置かない）。
  if (beatsPerMeasure > 1) {
    pushNote(notes, GM_SNARE, measureStartTick + beatTicks, SNARE_DURATION_TICKS, 100);
  }

  // ハイハットは4分音符刻みに間引く。
  for (let beat = 0; beat < beatsPerMeasure; beat += 1) {
    pushNote(notes, GM_CLOSED_HIHAT, measureStartTick + beat * beatTicks, HIHAT_DURATION_TICKS, 75);
  }

  return notes;
}

/** 指定小節の最後の1拍分に該当するノートを除外する（フィルイン差し替え用）。 */
function removeNotesInLastBeat(
  notes: MidiNoteEvent[],
  lastBeatStartTick: number,
  lastBeatEndTick: number
): MidiNoteEvent[] {
  return notes.filter((note) => note.startTick < lastBeatStartTick || note.startTick >= lastBeatEndTick);
}

/** 最後の1拍分を16分音符×4連打のスネアフィルインに差し替える。 */
function buildFillInNotes(lastBeatStartTick: number, beatTicks: number): MidiNoteEvent[] {
  const notes: MidiNoteEvent[] = [];
  const sixteenthTicks = beatTicks / 4;
  const velocities = [88, 96, 104, 112];

  for (let i = 0; i < 4; i += 1) {
    pushNote(
      notes,
      GM_SNARE,
      lastBeatStartTick + i * sixteenthTicks,
      FILL_SNARE_DURATION_TICKS,
      velocities[i]
    );
  }

  return notes;
}

// ---------------------------------------------------------------------------
// EDM Build-upセクション用: 段階的に細分化するスネアロール（pronpt03.md）
// 前半=4分音符 → 中盤=8分音符 → 後半=16分音符 → 最後の1拍はブレイク（無音）。
// ベロシティもじわじわ上げてテンションを煽る。
// ---------------------------------------------------------------------------

/**
 * Build-upセクション全体（measureCount小節分）に対して、段階的に細分化する
 * スネアロールのMidiNoteEvent配列を生成する。最後の1拍は無音（ブレイク）にして
 * 直後のDropへの「溜め」を作る。
 */
export function generateBuildUpSnareRoll(
  measureCount: number,
  timeSignature: TimeSignature
): MidiNoteEvent[] {
  const beatTicks = beatTicksOf(timeSignature);
  const beatsPerMeasure = timeSignature.numerator;
  const totalTicks = measureCount * beatsPerMeasure * beatTicks;
  // 最後の1拍はブレイク（無音）として確保する。
  const breakTicks = Math.min(beatTicks, totalTicks);
  const fillableTicks = totalTicks - breakTicks;
  if (fillableTicks <= 0) {
    return [];
  }

  // 埋める区間を 前半50% = 4分音符 / 続く25% = 8分音符 / 残り25% = 16分音符 の3フェーズに分割する。
  const phaseBoundaries = [
    { endTick: Math.round(fillableTicks * 0.5), stepTicks: beatTicks },
    { endTick: Math.round(fillableTicks * 0.75), stepTicks: beatTicks / 2 },
    { endTick: fillableTicks, stepTicks: beatTicks / 4 },
  ];

  const notes: MidiNoteEvent[] = [];
  const minVelocity = 55;
  const maxVelocity = 120;

  let currentTick = 0;
  for (const phase of phaseBoundaries) {
    const stepTicks = Math.max(1, phase.stepTicks);
    while (currentTick < phase.endTick) {
      const progress = currentTick / fillableTicks; // 0〜1で盛り上がりの進行度
      const velocity = minVelocity + (maxVelocity - minVelocity) * progress;
      pushNote(notes, GM_SNARE, currentTick, Math.max(1, Math.round(stepTicks * 0.9)), velocity);
      currentTick += stepTicks;
    }
    currentTick = phase.endTick;
  }

  return notes;
}

// ---------------------------------------------------------------------------
// 公開API
// ---------------------------------------------------------------------------

/**
 * ドラムパターンID・小節数・拍子・フィルイン有無から、'drums'トラックの
 * MidiNoteEvent配列を生成する。
 */
export function generateDrumPattern(
  patternId: DrumPatternId,
  measureCount: number,
  timeSignature: TimeSignature,
  withFillIn: boolean
): MidiNoteEvent[] {
  const measureTicks = totalTicksForMeasures(1, timeSignature);
  const beatTicks = beatTicksOf(timeSignature);
  const beatsPerMeasure = timeSignature.numerator;

  const notes: MidiNoteEvent[] = [];

  for (let measureIndex = 0; measureIndex < measureCount; measureIndex += 1) {
    const measureStartTick = measureIndex * measureTicks;

    let measureNotes: MidiNoteEvent[];
    switch (patternId) {
      case '8beat':
        measureNotes = generateEightBeatMeasure(measureStartTick, beatsPerMeasure, beatTicks);
        break;
      case 'four-on-floor':
        measureNotes = generateFourOnFloorMeasure(measureStartTick, beatsPerMeasure, beatTicks);
        break;
      case 'half-time':
        measureNotes = generateHalfTimeMeasure(measureStartTick, beatsPerMeasure, beatTicks);
        break;
      default:
        measureNotes = [];
        break;
    }

    // 4小節ごとの頭（最初の小節を含む）に薄くクラッシュを入れて展開感を出す。
    if (measureIndex % 4 === 0) {
      pushNote(measureNotes, GM_CRASH, measureStartTick, CRASH_DURATION_TICKS, 60);
    }

    // フィルイン: 4小節目・8小節目…（measureIndex % 4 === 3）の最後の1拍分を
    // スネア16分音符×4連打に差し替える。
    if (withFillIn && beatsPerMeasure > 0 && measureIndex % 4 === 3) {
      const lastBeatStartTick = measureStartTick + (beatsPerMeasure - 1) * beatTicks;
      const lastBeatEndTick = measureStartTick + measureTicks;
      measureNotes = removeNotesInLastBeat(measureNotes, lastBeatStartTick, lastBeatEndTick);
      measureNotes.push(...buildFillInNotes(lastBeatStartTick, beatTicks));
    }

    notes.push(...measureNotes);
  }

  return notes;
}
