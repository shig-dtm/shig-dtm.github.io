import { describe, expect, it } from 'vitest';
import { DEFAULT_TIME_SIGNATURE, TICKS_PER_QUARTER_NOTE } from '@/types';
import { buildChordDefinition } from './chordUtils';
import {
  createChordEvent,
  getChordAtTick,
  getChordsInMeasure,
  getMeasureIndexForTick,
  groupChordEventsByMeasure,
  mergeLockedMeasureEvents,
  progressionToChordEvents,
  ticksPerMeasureOf,
} from './chordEvents';

const measureTicks = ticksPerMeasureOf(DEFAULT_TIME_SIGNATURE);

function sampleProgression() {
  return [buildChordDefinition(0, 0, 'maj7'), buildChordDefinition(1, 5, 'min7')];
}

describe('getMeasureIndexForTick / getChordsInMeasure', () => {
  it('Tickから小節インデックスを正しく求める', () => {
    expect(getMeasureIndexForTick(0, measureTicks)).toBe(0);
    expect(getMeasureIndexForTick(measureTicks - 1, measureTicks)).toBe(0);
    expect(getMeasureIndexForTick(measureTicks, measureTicks)).toBe(1);
  });

  it('指定小節に開始位置があるChordEventのみを返す', () => {
    const events = progressionToChordEvents(sampleProgression(), measureTicks, 'standard');
    expect(getChordsInMeasure(events, 0, measureTicks)).toHaveLength(1);
    expect(getChordsInMeasure(events, 0, measureTicks)[0].chord.chordName).toBe('Cmaj7');
    expect(getChordsInMeasure(events, 1, measureTicks)[0].chord.chordName).toBe('Fm7');
  });
});

describe('progressionToChordEvents', () => {
  it('standardは1小節1イベントのまま変換する', () => {
    const events = progressionToChordEvents(sampleProgression(), measureTicks, 'standard');
    expect(events).toHaveLength(2);
    expect(events[0]).toMatchObject({ startTick: 0, durationTick: measureTicks });
    expect(events[1]).toMatchObject({ startTick: measureTicks, durationTick: measureTicks });
  });

  it('half-measure-changeは各小節を前半・後半の2イベントに分割し、同じ和音を再アタックする', () => {
    const events = progressionToChordEvents(sampleProgression(), measureTicks, 'half-measure-change');
    expect(events).toHaveLength(4);
    const half = measureTicks / 2;
    expect(events[0]).toMatchObject({ startTick: 0, durationTick: half, chord: expect.objectContaining({ chordName: 'Cmaj7' }) });
    expect(events[1]).toMatchObject({ startTick: half, durationTick: half, chord: expect.objectContaining({ chordName: 'Cmaj7' }) });
    expect(events[2]).toMatchObject({ startTick: measureTicks, durationTick: half });

    // getChordAtTickで前半・後半それぞれ正しいイベントが取得できる。
    expect(getChordAtTick(events, 0)?.chord.chordName).toBe('Cmaj7');
    expect(getChordAtTick(events, half)?.chord.chordName).toBe('Cmaj7');
    expect(getChordAtTick(events, measureTicks + half)?.chord.chordName).toBe('Fm7');
  });

  it('syncopatedは2番目以降のイベントの開始位置を8分音符分前倒しし、直前のイベントを短くする', () => {
    const events = progressionToChordEvents(sampleProgression(), measureTicks, 'syncopated');
    const eighth = TICKS_PER_QUARTER_NOTE / 2;
    expect(events[0]).toMatchObject({ startTick: 0, durationTick: measureTicks - eighth });
    expect(events[1]).toMatchObject({ startTick: measureTicks - eighth, durationTick: measureTicks + eighth });

    // 4拍目裏（3.5拍目）から食い込んだ2番目のコードがgetChordAtTickで正しく取得できる。
    expect(getChordAtTick(events, measureTicks - eighth)?.chord.chordName).toBe('Fm7');
    expect(getChordAtTick(events, measureTicks - eighth - 1)?.chord.chordName).toBe('Cmaj7');
  });
});

describe('groupChordEventsByMeasure', () => {
  it('小節ごとにChordEventをグルーピングする（イベントの無い小節は空配列）', () => {
    const events = [createChordEvent(buildChordDefinition(0, 0, 'maj7'), 0, measureTicks)];
    const groups = groupChordEventsByMeasure(events, measureTicks, 3);
    expect(groups).toHaveLength(3);
    expect(groups[0].events).toHaveLength(1);
    expect(groups[1].events).toHaveLength(0);
    expect(groups[2].events).toHaveLength(0);
  });
});

describe('mergeLockedMeasureEvents（小節ロック）', () => {
  it('ロックされた小節のChordEventは維持し、未ロックの小節はnewEventsに差し替える', () => {
    const oldEvents = progressionToChordEvents(sampleProgression(), measureTicks, 'standard');
    const newProgression = [buildChordDefinition(0, 7, 'dom7'), buildChordDefinition(1, 2, 'min7')];
    const newEvents = progressionToChordEvents(newProgression, measureTicks, 'standard');

    const merged = mergeLockedMeasureEvents(oldEvents, newEvents, [0], measureTicks);
    expect(getChordAtTick(merged, 0)?.chord.chordName).toBe('Cmaj7'); // 小節0はロックにより維持
    expect(getChordAtTick(merged, measureTicks)?.chord.chordName).toBe('Dm7'); // 小節1は新しい進行に差し替え
  });

  it('小節ロック時、ロック小節内の複数ChordEvent（動きあり等）もすべて保持される', () => {
    const oldEvents = progressionToChordEvents(sampleProgression(), measureTicks, 'half-measure-change');
    const newProgression = [buildChordDefinition(0, 7, 'dom7'), buildChordDefinition(1, 2, 'min7')];
    const newEvents = progressionToChordEvents(newProgression, measureTicks, 'standard');

    const merged = mergeLockedMeasureEvents(oldEvents, newEvents, [0], measureTicks);
    const measure0Events = merged.filter((e) => e.startTick < measureTicks);
    expect(measure0Events).toHaveLength(2); // half-measure-changeで分割された2イベントとも維持される
  });

  it('ロック小節が無い場合はnewEventsをそのまま返す', () => {
    const oldEvents = progressionToChordEvents(sampleProgression(), measureTicks, 'standard');
    const newEvents = progressionToChordEvents(
      [buildChordDefinition(0, 7, 'dom7'), buildChordDefinition(1, 2, 'min7')],
      measureTicks,
      'standard',
    );
    expect(mergeLockedMeasureEvents(oldEvents, newEvents, [], measureTicks)).toBe(newEvents);
  });
});
