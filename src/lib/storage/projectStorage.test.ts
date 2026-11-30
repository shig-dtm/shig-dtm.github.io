import { describe, expect, it } from 'vitest';
import { DEFAULT_TIME_SIGNATURE, TICKS_PER_QUARTER_NOTE } from '@/types';
import { migrateProjectDocument } from './projectStorage';

/** schemaVersion:1（旧形式）のプロジェクトJSONを素朴に組み立てる。 */
function legacyV1Document() {
  return {
    schemaVersion: 1,
    id: 'project-legacy-1',
    title: '旧プロジェクト',
    updatedAt: '2024-01-01T00:00:00.000Z',
    moodTagId: 'lofi_chill',
    bpm: 90,
    timeSignature: DEFAULT_TIME_SIGNATURE,
    accompanimentPatternId: 'whole-note-pad',
    measureCount: 4,
    sections: [
      {
        id: 'section-initial',
        role: 'A',
        label: 'メイン',
        measureCount: 2,
        chordProgression: [
          {
            measureIndex: 0,
            rootPitchClass: 0,
            quality: 'maj7',
            chordName: 'Cmaj7',
            chordToneMidis: [60, 64, 67, 71],
            tensionMidis: [62, 66, 69],
            avoidMidis: [65],
            scalePitchClasses: [0, 2, 4, 5, 7, 9, 11],
          },
          {
            measureIndex: 1,
            rootPitchClass: 5,
            quality: 'min7',
            chordName: 'Fm7',
            chordToneMidis: [65, 68, 72, 75],
            tensionMidis: [67, 70, 74],
            avoidMidis: [],
            scalePitchClasses: [0, 2, 3, 5, 7, 9, 10],
          },
        ],
        tracks: {},
      },
    ],
    currentSectionId: 'section-initial',
  };
}

describe('migrateProjectDocument（v1→v2マイグレーション）', () => {
  it('schemaVersion:1の旧データをデータ欠損・クラッシュ無くv2構造へ変換する', () => {
    const migrated = migrateProjectDocument(legacyV1Document());

    expect(migrated.schemaVersion).toBe(2);
    expect(migrated.generationSettings).toEqual({
      keyPreference: 'random',
      spiceLevel: 0,
      voicingStyle: null,
      harmonicRhythm: 'standard',
    });

    const section = migrated.sections[0];
    expect(section.lockedMeasures).toEqual([]);
    expect(section.chordEvents).toHaveLength(2);

    const measureTicks = DEFAULT_TIME_SIGNATURE.numerator * TICKS_PER_QUARTER_NOTE;
    expect(section.chordEvents[0]).toMatchObject({ startTick: 0, durationTick: measureTicks });
    expect(section.chordEvents[0].chord.chordName).toBe('Cmaj7');
    expect(section.chordEvents[1]).toMatchObject({ startTick: measureTicks, durationTick: measureTicks });
    expect(section.chordEvents[1].chord.chordName).toBe('Fm7');

    // id/title/bpm等、本体データは失われていない。
    expect(migrated.id).toBe('project-legacy-1');
    expect(migrated.title).toBe('旧プロジェクト');
    expect(migrated.bpm).toBe(90);
    expect(migrated.currentSectionId).toBe('section-initial');
  });

  it('既にv2として有効なデータはそのまま返す', () => {
    const v1Migrated = migrateProjectDocument(legacyV1Document());
    const reMigrated = migrateProjectDocument(v1Migrated);
    expect(reMigrated).toEqual(v1Migrated);
  });

  it('壊れたデータ・他アプリのデータは例外を投げずに新規プロジェクトへフォールバックする', () => {
    expect(() => migrateProjectDocument({ foo: 'bar' })).not.toThrow();
    const fallback = migrateProjectDocument({ foo: 'bar' });
    expect(fallback.schemaVersion).toBe(2);
    expect(fallback.sections.length).toBeGreaterThan(0);
  });
});
