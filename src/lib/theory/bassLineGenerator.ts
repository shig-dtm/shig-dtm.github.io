// ============================================================================
// bassLineGenerator.ts
// コード進行から「動くベースライン」のMidiNoteEvent配列を生成する。
// 基本は拍（4分音符）ごとのルート弾きだが、各小節最後の拍は次の小節の
// ルートへ向かうパッシングトーンに差し替え、さらに時々オクターブ跳躍で
// 単調さを避ける。副作用無しの純粋関数のみで構成する。
// ============================================================================

import type { ChordDefinition, ChordEvent, MidiNoteEvent, TimeSignature } from '../../types';
import { TICKS_PER_QUARTER_NOTE } from '../../types';

/** ベースラインの実用音域（低すぎ・高すぎを避ける）。 */
const BASS_RANGE_LOW = 28; // E1付近
const BASS_RANGE_HIGH = 55; // G3付近

/** 小節に1回、オクターブ跳躍バリエーションを入れる確率（「2小節に1回程度」の近似）。 */
const OCTAVE_JUMP_PROBABILITY = 0.5;

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

function randomVelocity(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

/** pitchを基準値(reference)から6半音以内に収まるようオクターブ移調する。 */
function alignToNearestOctave(pitch: number, reference: number): number {
  let aligned = pitch;
  while (aligned - reference > 6) {
    aligned -= 12;
  }
  while (reference - aligned > 6) {
    aligned += 12;
  }
  return aligned;
}

/** ルート音をベース実用音域（BASS_RANGE_LOW〜BASS_RANGE_HIGH）に収める。 */
function resolveBassRoot(rootMidi: number): number {
  let bass = rootMidi - 12; // まず1オクターブ下げる
  while (bass > BASS_RANGE_HIGH) {
    bass -= 12;
  }
  while (bass < BASS_RANGE_LOW) {
    bass += 12;
  }
  return bass;
}

/**
 * 現在のベースルート(fromBassRoot)から、次の小節のコードルート(nextChord)へ
 * 向かうパッシングトーン（経由音）を計算する。
 * ダイアトニックな全音での接近を優先し、無ければ半音接近にフォールバックする。
 */
function computePassingTone(fromBassRoot: number, currentChord: ChordDefinition, nextChord: ChordDefinition): number {
  const nextRootAbsolute = nextChord.chordToneMidis[0];
  const target = alignToNearestOctave(nextRootAbsolute, fromBassRoot);

  if (target === fromBassRoot) {
    return fromBassRoot; // 次のコードもルートが実質同じ音なら動かす必要が無い
  }

  const direction = target > fromBassRoot ? 1 : -1;
  const wholeStepCandidate = target - direction * 2;
  const halfStepCandidate = target - direction * 1;

  const diatonicSet = new Set([
    ...currentChord.scalePitchClasses.map(normalizePitchClass),
    ...nextChord.scalePitchClasses.map(normalizePitchClass),
  ]);

  // 全音接近がダイアトニックでも、ちょうど「今鳴らしているルートと同じ音」に
  // なってしまう場合（ルート移動がちょうど全音のケース）は動きが生まれないため、
  // 半音接近にフォールバックする。
  if (diatonicSet.has(normalizePitchClass(wholeStepCandidate)) && wholeStepCandidate !== fromBassRoot) {
    return wholeStepCandidate;
  }
  return halfStepCandidate;
}

/**
 * startTick〜startTick+durationTickの区間を、できるだけ実際の拍（絶対Tickでの
 * 4分音符グリッド）に揃えた拍単位の長さ配列へ分割する。
 * event.durationTickを単純に「丸めた拍数で均等割り」すると、half-measure-changeや
 * syncopatedでイベントの開始/長さが4分音符の倍数でない場合に、実際の拍から
 * ずれた長さの「拍」が生成されてしまう（例: 1680Tick=3.5拍をround(3.5)=4拍で
 * 均等割りすると、実在しない420Tickという拍になる）。
 * 絶対Tickでの4分音符境界に先頭・末尾を揃え、ずれ分だけを短い拍として
 * 先頭または末尾に残すことで、実際の拍グリッドとの整合を保つ。
 */
function splitIntoBeatDurations(startTick: number, durationTick: number, quarterNoteTicks: number): number[] {
  const endTick = startTick + durationTick;
  const durations: number[] = [];
  let cursor = startTick;

  const firstBoundary = Math.ceil(cursor / quarterNoteTicks) * quarterNoteTicks;
  if (firstBoundary > cursor && firstBoundary < endTick) {
    durations.push(firstBoundary - cursor);
    cursor = firstBoundary;
  }
  while (cursor + quarterNoteTicks <= endTick) {
    durations.push(quarterNoteTicks);
    cursor += quarterNoteTicks;
  }
  if (cursor < endTick) {
    durations.push(endTick - cursor);
  }
  return durations.length > 0 ? durations : [durationTick];
}

/**
 * コードイベント列・拍子・BPMから「動くベースライン」のMidiNoteEvent配列を生成する。
 * 各イベントのstartTick/durationTickをそのまま拍（4分音符）単位に分割するため、
 * 1小節1コードに限らず動きあり（2拍チェンジ）・シンコペーションのChordEvent[]にも対応する。
 * 次のコードへ向かうパッシングトーンは、常に「時間的に次のChordEvent」を基準にする。
 * （BPMはティック計算には使用しない。将来的なテンポ依存のグルーヴ調整のために引数として保持）
 */
export function generateBassLine(
  events: ChordEvent[],
  timeSignature: TimeSignature,
  bpm: number
): MidiNoteEvent[] {
  // 現時点ではBPMはティック計算に使用しない（将来的なテンポ依存のグルーヴ調整のために引数として保持）。
  void bpm;
  void timeSignature;
  const quarterNoteTicks = TICKS_PER_QUARTER_NOTE;

  const sortedEvents = [...events].sort((a, b) => a.startTick - b.startTick);
  const notes: MidiNoteEvent[] = [];

  sortedEvents.forEach((event, eventIndex) => {
    const chord = event.chord;
    const bassRoot = resolveBassRoot(chord.chordToneMidis[0]);
    const nextEvent = sortedEvents[eventIndex + 1];
    const beatDurations = splitIntoBeatDurations(event.startTick, event.durationTick, quarterNoteTicks);
    const beatsInEvent = beatDurations.length;

    const beatPitches: number[] = [];
    for (let beat = 0; beat < beatsInEvent; beat += 1) {
      const isLastBeat = beat === beatsInEvent - 1;
      if (isLastBeat && nextEvent) {
        beatPitches.push(computePassingTone(bassRoot, chord, nextEvent.chord));
      } else {
        beatPitches.push(bassRoot);
      }
    }

    // 単調さを避けるため、2小節に1回程度の頻度で、最後の拍（パッシングトーン用）
    // 以外のいずれか1拍をランダムにオクターブ上下へ跳躍させる。
    if (beatsInEvent > 1 && Math.random() < OCTAVE_JUMP_PROBABILITY) {
      const jumpableBeatIndices = beatPitches.map((_, idx) => idx).filter((idx) => idx !== beatsInEvent - 1);
      if (jumpableBeatIndices.length > 0) {
        const targetIndex = jumpableBeatIndices[Math.floor(Math.random() * jumpableBeatIndices.length)];
        const direction = Math.random() < 0.5 ? 1 : -1;
        const jumped = beatPitches[targetIndex] + direction * 12;
        if (jumped >= BASS_RANGE_LOW - 12 && jumped <= BASS_RANGE_HIGH + 12) {
          beatPitches[targetIndex] = jumped;
        }
      }
    }

    let beatStartTick = event.startTick;
    for (let beat = 0; beat < beatsInEvent; beat += 1) {
      const beatDuration = beatDurations[beat];
      notes.push({
        track: 'bass',
        pitch: beatPitches[beat],
        startTick: beatStartTick,
        durationTicks: beatDuration,
        velocity: randomVelocity(85, 95),
      });
      beatStartTick += beatDuration;
    }
  });

  return notes;
}
