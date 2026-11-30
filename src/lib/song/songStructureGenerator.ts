// ============================================================================
// songStructureGenerator.ts
// 「1曲まるごと構成ジェネレーター」の純粋ロジック。
// プリセット（SongStructurePresetId）ごとに定義したセクション役割・小節数の
// 列をもとに、各セクションのコード進行・伴奏MIDIノートを生成して
// ProjectSection[] を組み立てる。
//
// 注意: UI/Context には一切依存しない純粋関数群。
// ============================================================================

import type {
  AccompanimentPatternId,
  ChordEvent,
  ChordProgression,
  HarmonicRhythmStyle,
  MidiNoteEvent,
  MoodTagId,
  ProjectSection,
  SectionRole,
  SongStructurePresetId,
  TimeSignature,
} from '../../types';
import {
  adjustMakeFancier,
  buildChordProgressionForAnyMeasureCount,
  generateAccompanimentNotes,
  generateBassLine,
  generateBuildUpSnareRoll,
  generateDrumPattern,
  pickRandomMoodVariant,
  progressionToChordEvents,
  ticksPerMeasureOf,
  transposeChordProgression,
} from '../theory';

// ---------------------------------------------------------------------------
// プリセットごとのセクション構成（役割 + 小節数）定義
// 合計小節数は64〜96小節の範囲に収めている。
// ---------------------------------------------------------------------------

interface SectionBlueprint {
  role: SectionRole;
  measureCount: number;
}

/**
 * 王道アニソン構成。
 * Intro → A → B → サビ → A → B → サビ → (ラスサビ前の短いBメロ的ブレイク) → サビ(ラスサビ) → Outro
 * 合計: 4+8+8+8+8+8+8+4+8+4 = 68小節
 */
const ANISON_STANDARD_BLUEPRINT: SectionBlueprint[] = [
  { role: 'Intro', measureCount: 4 },
  { role: 'A', measureCount: 8 },
  { role: 'B', measureCount: 8 },
  { role: 'Chorus', measureCount: 8 },
  { role: 'A', measureCount: 8 },
  { role: 'B', measureCount: 8 },
  { role: 'Chorus', measureCount: 8 },
  { role: 'B', measureCount: 4 }, // ラスサビ前の短い間奏的Bメロ
  { role: 'Chorus', measureCount: 8 }, // ラスサビ
  { role: 'Outro', measureCount: 4 },
];

/**
 * ボカロ・ネット音楽風構成。
 * 展開が速く、セクション数が多め。BメロやD-Melo的なBを短く挟んで
 * 畳みかけるように何度もサビへ向かう。
 * 合計: 4+8+4+8+8+4+8+8+8+4 = 64小節
 */
const VOCALOID_NET_BLUEPRINT: SectionBlueprint[] = [
  { role: 'Intro', measureCount: 4 },
  { role: 'A', measureCount: 8 },
  { role: 'B', measureCount: 4 },
  { role: 'Chorus', measureCount: 8 },
  { role: 'A', measureCount: 8 },
  { role: 'B', measureCount: 4 },
  { role: 'Chorus', measureCount: 8 },
  { role: 'B', measureCount: 8 }, // D-Melo的な落ち着いた展開パート
  { role: 'Chorus', measureCount: 8 }, // ラスサビ
  { role: 'Outro', measureCount: 4 },
];

/**
 * チルBGM構成。
 * 起伏を抑え、ループしやすいようセクション数を少なく・小節数を長めにする。
 * 合計: 8+16+16+16+8 = 64小節
 */
const CHILL_BGM_BLUEPRINT: SectionBlueprint[] = [
  { role: 'Intro', measureCount: 8 },
  { role: 'A', measureCount: 16 },
  { role: 'B', measureCount: 16 },
  { role: 'A', measureCount: 16 },
  { role: 'Outro', measureCount: 8 },
];

/**
 * 王道EDM（Progressive House / Big Room風）構成。
 * Intro → Breakdown → Build-up → Drop1 → Breakdown → Build-up → Drop2 → Outro
 * 合計: 8+16+8+16+16+8+16+8 = 96小節
 */
const EDM_PROGRESSIVE_BLUEPRINT: SectionBlueprint[] = [
  { role: 'Intro', measureCount: 8 },
  { role: 'Breakdown', measureCount: 16 },
  { role: 'BuildUp', measureCount: 8 },
  { role: 'Drop', measureCount: 16 },
  { role: 'Breakdown', measureCount: 16 },
  { role: 'BuildUp', measureCount: 8 },
  { role: 'Drop', measureCount: 16 },
  { role: 'Outro', measureCount: 8 },
];

/**
 * Future Bass / ネット音楽×EDMハイブリッド構成。
 * Intro → Verse → Build-up → Drop → Verse2 → Build-up2 → Drop2 → Outro
 * 合計: 8+8+8+16+8+8+16+8 = 80小節
 */
const EDM_FUTURE_BASS_HYBRID_BLUEPRINT: SectionBlueprint[] = [
  { role: 'Intro', measureCount: 8 },
  { role: 'Verse', measureCount: 8 },
  { role: 'BuildUp', measureCount: 8 },
  { role: 'Drop', measureCount: 16 },
  { role: 'Verse', measureCount: 8 },
  { role: 'BuildUp', measureCount: 8 },
  { role: 'Drop', measureCount: 16 },
  { role: 'Outro', measureCount: 8 },
];

const SONG_STRUCTURE_BLUEPRINTS: Record<SongStructurePresetId, SectionBlueprint[]> = {
  anison_standard: ANISON_STANDARD_BLUEPRINT,
  vocaloid_net: VOCALOID_NET_BLUEPRINT,
  chill_bgm: CHILL_BGM_BLUEPRINT,
  edm_progressive: EDM_PROGRESSIVE_BLUEPRINT,
  edm_future_bass_hybrid: EDM_FUTURE_BASS_HYBRID_BLUEPRINT,
};

// ---------------------------------------------------------------------------
// 役割ごとの表示名・伴奏パターンの傾向
// ---------------------------------------------------------------------------

export const ROLE_BASE_LABEL: Record<SectionRole, string> = {
  Intro: 'イントロ',
  A: 'Aメロ',
  B: 'Bメロ',
  Chorus: 'サビ',
  Outro: 'アウトロ',
  Verse: 'Verse',
  Breakdown: 'Breakdown',
  BuildUp: 'Build-up',
  Drop: 'Drop',
};

/** 役割名を連番付き表示に変換する際に使う丸数字（1〜10まで対応）。 */
const CIRCLED_NUMERALS = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩'];

function circledNumeral(oneBasedIndex: number): string {
  return CIRCLED_NUMERALS[oneBasedIndex - 1] ?? `(${oneBasedIndex})`;
}

// ---------------------------------------------------------------------------
// ヘルパー: 任意の小節数（4の倍数）に対応するコード進行を生成する。
// generateChordProgression は4 or 8小節単位でしか呼べないため、
// 4/8小節チャンクに分割して複数回呼び出し、measureIndexをセクション内で
// 0始まりの連番に振り直して連結する。
// ---------------------------------------------------------------------------

function buildChordProgressionForMeasureCount(
  moodTagId: MoodTagId,
  measureCount: number,
  keyPitchClass: number
): ChordProgression {
  // 1曲全体で調性を統一するため、キー(keyPitchClass)は呼び出し側（1曲まるごと生成）が
  // マスターキーとして固定で渡す。度数パターンのバリエーションだけはセクションごとに
  // ランダムに選び、1セクションが複数チャンクに分割されても同じバリエーションのまま
  // つながるよう、チャンクをまたいで使う選択を1回だけ行う。
  const variantIndex = pickRandomMoodVariant(moodTagId).variantIndex;
  return buildChordProgressionForAnyMeasureCount(moodTagId, measureCount, keyPitchClass, variantIndex);
}

// ---------------------------------------------------------------------------
// ヘルパー: 役割ごとの伴奏パターン決定
// - Chorus: 'bridge-mute-comping'（刻み系で勢いを出す）
// - Intro/Outro: 'whole-note-pad'（シンプルな持続和音）
// - A/B: ユーザー選択の accompanimentPatternId をそのまま使う
// ---------------------------------------------------------------------------

function resolveAccompanimentPatternForRole(
  role: SectionRole,
  userAccompanimentPatternId: AccompanimentPatternId
): AccompanimentPatternId {
  switch (role) {
    case 'Chorus':
    case 'Drop':
      // サビ／Dropは厚みのある刻み系ボイシングで盛り上げる。
      return 'bridge-mute-comping';
    case 'Intro':
    case 'Outro':
    case 'Breakdown':
      // イントロ・アウトロ・Breakdownは音数を抜いたシンプルな持続和音。
      return 'whole-note-pad';
    case 'BuildUp':
      // Build-upは次のDropへ向けて徐々にテンションを上げる刻み系。
      return 'bridge-mute-comping';
    case 'A':
    case 'B':
    case 'Verse':
      return userAccompanimentPatternId;
    default:
      return userAccompanimentPatternId;
  }
}

/**
 * 役割ごとのEDM特有の自動生成トラック（Phase: pronpt03.md セクション4.2）を返す。
 * - Build-up: スネアロールが段階的に細分化するドラムトラックを自動生成する。
 * - Drop: 盛り上がり最大化のため4つ打ちドラム（フィルイン込み）＋動くベースラインを自動生成する。
 * - それ以外の役割では何も自動生成しない（undefined）。
 */
function buildEdmRoleTracks(
  role: SectionRole,
  measureCount: number,
  chordEvents: ChordEvent[],
  timeSignature: TimeSignature,
  bpm: number
): Partial<Record<'drums' | 'bass', MidiNoteEvent[]>> {
  if (role === 'BuildUp') {
    return { drums: generateBuildUpSnareRoll(measureCount, timeSignature) };
  }
  if (role === 'Drop') {
    return {
      drums: generateDrumPattern('four-on-floor', measureCount, timeSignature, true),
      bass: generateBassLine(chordEvents, timeSignature, bpm),
    };
  }
  return {};
}

// ---------------------------------------------------------------------------
// セクションのラベル（日本語表示名）を決定する。
// 同じ役割が構成内に複数回登場する場合は "Aメロ①" のように連番を振る。
// ---------------------------------------------------------------------------

function buildSectionLabels(blueprints: SectionBlueprint[]): string[] {
  const totalCountByRole = new Map<SectionRole, number>();
  blueprints.forEach(({ role }) => {
    totalCountByRole.set(role, (totalCountByRole.get(role) ?? 0) + 1);
  });

  const runningIndexByRole = new Map<SectionRole, number>();

  return blueprints.map(({ role }) => {
    const totalForRole = totalCountByRole.get(role) ?? 1;
    const baseLabel = ROLE_BASE_LABEL[role];

    if (totalForRole <= 1) {
      return baseLabel;
    }

    const nextIndex = (runningIndexByRole.get(role) ?? 0) + 1;
    runningIndexByRole.set(role, nextIndex);
    return `${baseLabel}${circledNumeral(nextIndex)}`;
  });
}

// ---------------------------------------------------------------------------
// メイン関数
// ---------------------------------------------------------------------------

/**
 * プリセットID・雰囲気タグ・BPM・拍子・ユーザー選択の伴奏パターンから、
 * 1曲まるごとのセクション構成（ProjectSection[]）を生成する。
 *
 * - 各セクションのコード進行は measureCount ぴったりに生成され、
 *   measureIndex はセクション内で0始まりに振り直される。
 * - Chorus（サビ）は adjustMakeFancier で彩りを加えたコード進行を使用する。
 * - 伴奏パターンは役割ごとのルール（Chorus/Intro/Outro固定、A/Bはユーザー選択）に従う。
 * - tracks.melody 等は本関数では未設定（Phase B以降で追加）。
 */
export function generateSongStructure(
  presetId: SongStructurePresetId,
  moodTagId: MoodTagId,
  bpm: number,
  timeSignature: TimeSignature,
  accompanimentPatternId: AccompanimentPatternId,
  harmonicRhythmStyle: HarmonicRhythmStyle = 'standard'
): ProjectSection[] {
  const blueprints = SONG_STRUCTURE_BLUEPRINTS[presetId];
  const labels = buildSectionLabels(blueprints);

  // 1曲全体でキーを統一するため、マスターキーを1つだけ決定する
  // （セクションごとに独立してランダムなキーを選ぶと、曲の途中で脈絡なく
  // 転調したように聞こえてしまうため）。度数パターンのバリエーションは
  // buildChordProgressionForMeasureCount側でセクションごとにランダムに選ばれる。
  const masterKeyPitchClass = pickRandomMoodVariant(moodTagId).keyPitchClass;

  // ラスサビ／ラストドロップ（Chorus・Dropのうち最後に登場するもの）のみ、
  // 音楽理論上よくある自然な転調ルールとして+1半音の定番転調を適用する。
  const finalLiftSectionIndex = (() => {
    let lastIndex = -1;
    blueprints.forEach((b, i) => {
      if (b.role === 'Chorus' || b.role === 'Drop') lastIndex = i;
    });
    return lastIndex;
  })();

  return blueprints.map((blueprint, sectionIndex) => {
    const { role, measureCount } = blueprint;
    const label = labels[sectionIndex];

    const rawProgression = buildChordProgressionForMeasureCount(moodTagId, measureCount, masterKeyPitchClass);
    const keyAdjustedProgression: ChordProgression =
      sectionIndex === finalLiftSectionIndex ? transposeChordProgression(rawProgression, 1) : rawProgression;
    const chordProgression: ChordProgression =
      role === 'Chorus' || role === 'Drop' ? adjustMakeFancier(keyAdjustedProgression) : keyAdjustedProgression;

    const chordEvents: ChordEvent[] = progressionToChordEvents(
      chordProgression,
      ticksPerMeasureOf(timeSignature),
      harmonicRhythmStyle,
    );

    const sectionAccompanimentPatternId = resolveAccompanimentPatternForRole(
      role,
      accompanimentPatternId
    );

    const accompanimentNotes: MidiNoteEvent[] = generateAccompanimentNotes(
      chordEvents,
      sectionAccompanimentPatternId,
      timeSignature,
      bpm
    );

    const id = `section-${sectionIndex + 1}-${role.toLowerCase()}`;
    const edmRoleTracks = buildEdmRoleTracks(role, measureCount, chordEvents, timeSignature, bpm);

    return {
      id,
      role,
      label,
      measureCount,
      chordEvents,
      lockedMeasures: [],
      tracks: {
        accompaniment: accompanimentNotes,
        ...edmRoleTracks,
      },
    };
  });
}
