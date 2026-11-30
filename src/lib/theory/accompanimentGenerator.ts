// ============================================================================
// accompanimentGenerator.ts
// コード進行（ChordProgression）と伴奏パターンIDから、伴奏トラックの
// MidiNoteEvent配列を生成する。
// ============================================================================

import type {
  AccompanimentPatternId,
  ChordDefinition,
  ChordEvent,
  MidiNoteEvent,
  TimeSignature,
} from '../../types';
import { TICKS_PER_QUARTER_NOTE } from '../../types';

/** 1小節あたりのティック数を求める。 */
function ticksPerMeasure(timeSignature: TimeSignature): number {
  return timeSignature.numerator * ((TICKS_PER_QUARTER_NOTE * 4) / timeSignature.denominator);
}

/** 指定小節数分の合計ティック数を求める。 */
export function totalTicksForMeasures(measureCount: number, timeSignature: TimeSignature): number {
  return ticksPerMeasure(timeSignature) * measureCount;
}

function randomVelocity(min: number, max: number): number {
  return Math.round(min + Math.random() * (max - min));
}

/** 和音を構成する全音を測定長で1回発音（白玉パッド）。 */
function generateWholeNotePad(chord: ChordDefinition, measureStartTick: number, measureTicks: number): MidiNoteEvent[] {
  return chord.chordToneMidis.map((pitch) => ({
    track: 'accompaniment' as const,
    pitch,
    startTick: measureStartTick,
    durationTicks: measureTicks,
    velocity: randomVelocity(65, 75),
  }));
}

/** 和音構成音を8分音符刻みで昇順→降順に繰り返す分散和音（アルペジオ）。 */
function generateArpeggio(chord: ChordDefinition, measureStartTick: number, measureTicks: number): MidiNoteEvent[] {
  const eighthNoteTicks = TICKS_PER_QUARTER_NOTE / 2;
  const ascending = [...chord.chordToneMidis].sort((a, b) => a - b);

  if (ascending.length === 0) {
    return [];
  }

  // 昇順→降順（両端の音を重複させない）のピンポン再生シーケンスを作る。
  const descendingMiddle = ascending.length > 2 ? ascending.slice(1, -1).reverse() : [];
  const cycle = [...ascending, ...descendingMiddle];

  const stepCount = Math.floor(measureTicks / eighthNoteTicks);
  const notes: MidiNoteEvent[] = [];
  for (let step = 0; step < stepCount; step += 1) {
    const pitch = cycle[step % cycle.length];
    notes.push({
      track: 'accompaniment',
      pitch,
      startTick: measureStartTick + step * eighthNoteTicks,
      durationTicks: eighthNoteTicks,
      velocity: randomVelocity(75, 85),
    });
  }
  return notes;
}

/** 8分音符グリッドで和音を短く刻むミュートコンピング。 */
function generateBridgeMuteComping(
  chord: ChordDefinition,
  measureStartTick: number,
  measureTicks: number,
  options?: { skipFromRelativeTick?: number }
): MidiNoteEvent[] {
  const eighthNoteTicks = TICKS_PER_QUARTER_NOTE / 2;
  const muteDurationTicks = Math.max(1, Math.round(eighthNoteTicks * 0.4));
  const skipFromRelativeTick = options?.skipFromRelativeTick ?? Infinity;

  const stepCount = Math.floor(measureTicks / eighthNoteTicks);
  const notes: MidiNoteEvent[] = [];
  for (let step = 0; step < stepCount; step += 1) {
    const relativeTick = step * eighthNoteTicks;
    if (relativeTick >= skipFromRelativeTick) {
      continue; // ブレイク区間（キメ）は無音
    }

    const isDownbeat = step % 2 === 0; // 拍頭（4分音符の頭）かどうか
    const velocity = isDownbeat ? randomVelocity(85, 95) : randomVelocity(60, 70);

    for (const pitch of chord.chordToneMidis) {
      notes.push({
        track: 'accompaniment',
        pitch,
        startTick: measureStartTick + relativeTick,
        durationTicks: muteDurationTicks,
        velocity,
      });
    }
  }
  return notes;
}

/** 各拍（4分音符）ごとにルート音を1オクターブ下げて発音するベースライン。 */
function generateBassline(chord: ChordDefinition, measureStartTick: number, measureTicks: number): MidiNoteEvent[] {
  const quarterNoteTicks = TICKS_PER_QUARTER_NOTE;
  const rootMidi = chord.chordToneMidis[0];
  const bassPitch = rootMidi - 12;

  const stepCount = Math.floor(measureTicks / quarterNoteTicks);
  const notes: MidiNoteEvent[] = [];
  for (let step = 0; step < stepCount; step += 1) {
    notes.push({
      track: 'accompaniment',
      pitch: bassPitch,
      startTick: measureStartTick + step * quarterNoteTicks,
      durationTicks: quarterNoteTicks,
      velocity: randomVelocity(85, 95),
    });
  }
  return notes;
}

/**
 * コードイベント列・伴奏パターン・拍子・BPMから伴奏トラックのMidiNoteEvent配列を生成する。
 * 各イベントのstartTick/durationTickをそのまま使うため、1小節1コードに限らず
 * 動きあり（2拍チェンジ）・シンコペーションのChordEvent[]にも対応する。
 * （BPMはティック計算には使用しない。将来的なテンポ依存のグルーヴ調整のために引数として保持）
 */
export function generateAccompanimentNotes(
  events: ChordEvent[],
  patternId: AccompanimentPatternId,
  timeSignature: TimeSignature,
  _bpm: number
): MidiNoteEvent[] {
  const measureTicks = ticksPerMeasure(timeSignature);
  const quarterNoteTicks = TICKS_PER_QUARTER_NOTE;

  const notes: MidiNoteEvent[] = [];

  for (const event of events) {
    const chord = event.chord;
    const startTick = event.startTick;
    const durationTick = event.durationTick;

    switch (patternId) {
      case 'whole-note-pad':
        notes.push(...generateWholeNotePad(chord, startTick, durationTick));
        break;

      case 'arpeggio':
        notes.push(...generateArpeggio(chord, startTick, durationTick));
        break;

      case 'bridge-mute-comping':
        notes.push(...generateBridgeMuteComping(chord, startTick, durationTick));
        break;

      case 'break-rhythm': {
        // 4小節のまとまりの最後の小節は、後半2拍分を無音にしてキメのブレイクを作る。
        // どの小節に属すかは chord.measureIndex（コードが本来属する小節。syncopated等の
        // Tick前倒しの影響を受けない値）で判定する。event.startTickから
        // getMeasureIndexForTickで求めると、syncopatedスタイルでは開始位置が前の小節へ
        // 食い込むため小節番号が1つずれ、ブレイクが正しい小節に来なくなる。
        const measureIndex = chord.measureIndex;
        const isLastMeasureOfGroup = (measureIndex + 1) % 4 === 0;
        // 「後半2拍」は小節全体（measureTicks）に対しての位置であり、このChordEvent自身の
        // durationTickを基準にしてはいけない（half-measure-change等でこのイベントが
        // 小節の一部分しかカバーしていない場合、durationTickベースの計算では
        // 本来鳴らすべき前半部分まで無音になってしまう）。そのため、小節の絶対終端位置から
        // 2拍分遡った絶対Tickを求め、このイベント自身の開始位置からの相対Tickへ変換する。
        const measureAbsoluteStart = measureIndex * measureTicks;
        const breakAbsoluteStart = measureAbsoluteStart + measureTicks - 2 * quarterNoteTicks;
        const skipFromRelativeTick = isLastMeasureOfGroup ? Math.max(0, breakAbsoluteStart - startTick) : Infinity;
        notes.push(
          ...generateBridgeMuteComping(chord, startTick, durationTick, { skipFromRelativeTick })
        );
        break;
      }

      case 'bassline':
        notes.push(...generateBassline(chord, startTick, durationTick));
        break;

      default:
        break;
    }
  }

  return notes;
}
