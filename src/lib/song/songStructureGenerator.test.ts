import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateSongStructure } from './songStructureGenerator';
import { SONG_STRUCTURE_PRESETS } from '@/types';

describe('generateSongStructure (1曲まるごと構成ジェネレーター)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  for (const preset of SONG_STRUCTURE_PRESETS) {
    it(`${preset.id}: 全セクションが正の小節数・コード進行を持つ`, () => {
      const sections = generateSongStructure(preset.id, 'lofi_chill', 120, { numerator: 4, denominator: 4 }, 'whole-note-pad');
      expect(sections.length).toBeGreaterThan(0);
      for (const section of sections) {
        expect(section.measureCount).toBeGreaterThan(0);
        expect(section.chordEvents.length).toBeGreaterThan(0);
      }
    });
  }

  /**
   * Math.randomを固定シーケンスに差し替え、バリエーション選択・マスターキー選択を
   * 完全に決定的にしたうえで、実際の生成結果（手計算で検証済みのゴールデン値）と
   * 完全一致させて検証する。
   *
   * scalePitchClasses等の間接指標は、min7=Dorian固定などコード単位の簡易実装に
   * 依存し、度数上の機能（ii/iii/vi等）によらず同じスケール定義を使うため、
   * 「iii度に置かれたmin7」のような組み合わせでは同じキーでも一致しない場合があり、
   * キー一貫性の検証には使えない（このテストファイルの以前の版で誤検知した）。
   * そのため、根音・クオリティの厳密な期待値（度数オフセットから手計算）で直接確認する。
   */
  it('1曲全体でマスターキーが統一され、ラスサビ/ラストドロップのみ+1半音転調される（ゴールデン値検証）', () => {
    const sequence = [0.5, 0.1, 0.9, 0.3, 0.7, 0.2, 0.6, 0.4, 0.8, 0.05, 0.95, 0.15, 0.55, 0.25, 0.75, 0.35];
    let callIndex = 0;
    vi.spyOn(Math, 'random').mockImplementation(() => {
      const v = sequence[callIndex % sequence.length];
      callIndex += 1;
      return v;
    });

    const sections = generateSongStructure(
      'anison_standard',
      'lofi_chill',
      120,
      { numerator: 4, denominator: 4 },
      'whole-note-pad',
    );

    const byLabel = new Map(sections.map((s) => [s.label, s.chordEvents.map((e) => e.chord.chordName).join(' ')]));

    // キー=C#(1)。vi-IV-ii-V（A#m7-F#maj7-D#m7-G#7）バリエーション。
    const viIvIiV = 'A#m7 F#maj7 D#m7 G#7';
    // キー=C#(1)。I/III-IV-ii-V（分数コード）バリエーション。
    const iOverIiiIvIiV = 'C#maj7/F F#maj7 D#m7 G#7';
    // キー=C#(1)。I-iii-IV-V バリエーション。
    const iIiiIvV = 'C#maj7 Fm7 F#maj7 G#7';
    // 上記のいずれも、サビでは「もっとおしゃれにする」で9th化される。
    const fancier = (progression: string) =>
      progression
        .replace(/maj7/g, 'maj9')
        .replace(/m7(?!b5)/g, 'm9')
        .replace(/(?<![a-zA-Z])7/g, '9');
    const looped = (progression: string) => `${progression} ${progression}`;

    // 注: 分数コードはルートを残したまま最低音を追加する（構成音が1音増える）ため、
    // 白玉パッドの発音数＝randomVelocity（Math.random）の呼び出し回数も増え、
    // 固定シーケンス上で以降のバリエーション選択位置がずれる。期待値はその前提での実測値
    // （マスターキーC#統一・ラスサビのみD転調という検証意図は変わらない）。
    expect(byLabel.get('イントロ')).toBe(viIvIiV);
    expect(byLabel.get('Aメロ①')).toBe(looped(iOverIiiIvIiV));
    expect(byLabel.get('Bメロ①')).toBe(looped(iOverIiiIvIiV));
    expect(byLabel.get('サビ①')).toBe(looped(fancier(iIiiIvV)));
    expect(byLabel.get('Aメロ②')).toBe(looped(iOverIiiIvIiV));
    expect(byLabel.get('Bメロ②')).toBe(looped(viIvIiV));
    expect(byLabel.get('サビ②')).toBe(looped(fancier(iOverIiiIvIiV)));
    expect(byLabel.get('Bメロ③')).toBe(iIiiIvV);
    // ラスサビ（サビ③）は同じ度数パターンを+1半音した「もっとおしゃれにする」適用後の進行
    // （キーがC#(1)からD(2)へ転調している）。
    expect(byLabel.get('サビ③')).toBe(looped('Dmaj9/F# Gmaj9 Em9 A9'));
    expect(byLabel.get('アウトロ')).toBe(viIvIiV);
  });
});
