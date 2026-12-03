// ============================================================================
// chordUtils.ts
// コード定義（ChordDefinition）の構築と、任意のMIDIノートがそのコードに対して
// どういう役割（和音構成音／テンション／アボイド／スケール外）を持つかを判定する。
// ============================================================================

import type { ChordDefinition, ChordProgression, ChordQuality, NoteRole } from '../../types';

/** 12音のルート名（シャープ表記固定）。index = ピッチクラス(0-11, C=0)。 */
export const ROOT_NAMES: readonly string[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

/** コード構成音の度数（半音オフセット、ルート=0）。 */
const CHORD_TONE_INTERVALS: Record<ChordQuality, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  maj6: [0, 4, 7, 9],
  min6: [0, 3, 7, 9],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  min7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  sus4: [0, 5, 7],
  // 9thコード: 対応する7thコードの9th（テンション度数2）を正式な構成音に昇格させたもの。
  maj9: [0, 4, 7, 11, 2],
  min9: [0, 3, 7, 10, 2],
  dom9: [0, 4, 7, 10, 2],
};

/** テンション度数（半音オフセット）。 */
const TENSION_INTERVALS: Record<ChordQuality, number[]> = {
  maj7: [2, 6, 9], // 9th, #11th, 13th
  dom7: [2, 9], // 9th, 13th（11thは避ける）
  min7: [2, 5, 9], // 9th, 11th, 13th
  min6: [2, 5, 9], // 9th, 11th, 13th
  maj: [2, 9], // 9th, 13th
  maj6: [2, 9], // 9th, 13th
  min: [2, 5], // 9th, 11th
  min7b5: [5], // 11thのみ
  dim7: [],
  sus4: [],
  // 9thコードは9thが構成音に昇格済みのため、残りのテンションのみを持つ。
  maj9: [6, 9], // #11th, 13th
  min9: [5, 9], // 11th, 13th
  dom9: [9], // 13th
};

/** ダイアトニックスケール（親スケール）の半音オフセット集合。 */
const SCALE_INTERVALS: Record<ChordQuality, number[]> = {
  maj7: [0, 2, 4, 5, 7, 9, 11], // Ionian
  maj: [0, 2, 4, 5, 7, 9, 11], // Ionian
  maj6: [0, 2, 4, 5, 7, 9, 11], // Ionian
  min7: [0, 2, 3, 5, 7, 9, 10], // Dorian
  min: [0, 2, 3, 5, 7, 9, 10], // Dorian
  min6: [0, 2, 3, 5, 7, 9, 10], // Dorian
  dom7: [0, 2, 4, 5, 7, 9, 10], // Mixolydian
  sus4: [0, 2, 4, 5, 7, 9, 10], // Mixolydian
  min7b5: [0, 1, 3, 5, 6, 8, 10], // Locrian
  dim7: [0, 2, 3, 5, 6, 8, 9, 11], // コンビネーションディミニッシュ近似
  maj9: [0, 2, 4, 5, 7, 9, 11], // Ionian（maj7と同じ）
  min9: [0, 2, 3, 5, 7, 9, 10], // Dorian（min7と同じ）
  dom9: [0, 2, 4, 5, 7, 9, 10], // Mixolydian（dom7と同じ）
};

/** コード名表示用のクオリティ表記。 */
const QUALITY_SUFFIX: Record<ChordQuality, string> = {
  maj: '',
  min: 'm',
  maj7: 'maj7',
  min7: 'm7',
  dom7: '7',
  min7b5: 'm7-5',
  maj6: '6',
  min6: 'm6',
  dim7: 'dim7',
  sus4: 'sus4',
  maj9: 'maj9',
  min9: 'm9',
  dom9: '9',
};

/** 実用的な伴奏音域の下限・上限（G3〜G5付近）。 */
const PRACTICAL_RANGE_LOW = 55; // G3
const PRACTICAL_RANGE_HIGH = 79; // G5

/**
 * ルートのオクターブ基準値を求める。
 * 60 + rootPitchClass（C4=60基準）を出発点に、55〜79の実用音域に収まるよう
 * 必要であれば±12オクターブ補正する。
 */
function resolveRootBaseMidi(rootPitchClass: number): number {
  let base = 60 + rootPitchClass;
  while (base > PRACTICAL_RANGE_HIGH) {
    base -= 12;
  }
  while (base < PRACTICAL_RANGE_LOW) {
    base += 12;
  }
  return base;
}

function toAbsoluteMidis(rootBase: number, offsets: number[]): number[] {
  return offsets.map((offset) => rootBase + offset);
}

function normalizePitchClass(value: number): number {
  return ((value % 12) + 12) % 12;
}

/** referenceMidi未満で、ピッチクラスがpitchClassと一致する最も近いMIDIノート番号を返す。 */
function snapBelow(referenceMidi: number, pitchClass: number): number {
  let midi = referenceMidi - 1;
  while (normalizePitchClass(midi) !== pitchClass) {
    midi -= 1;
  }
  return midi;
}

/**
 * 指定の小節・ルート・クオリティから ChordDefinition を構築する。
 *
 * @param bassPitchClass 分数コード（オンコード）の最低音（0-11）。省略時・rootPitchClassと
 *   同じ場合は通常のコードと同じ（ルート音＝最低音）になる。指定時は、コードの構成音
 *   （ルート含む）はすべて残したまま、最も低い構成音よりさらに下にこの最低音を
 *   chordToneMidisの先頭へ追加する（例: G/B = B2, G3, B3, D4）。アレンジ生成（伴奏・
 *   ベースライン）はいずれもchordToneMidis[0]を「最低音（ベース基準）」として読むため、
 *   先頭に追加するだけで両方に自動的に反映される。
 */
export function buildChordDefinition(
  measureIndex: number,
  rootPitchClass: number,
  quality: ChordQuality,
  bassPitchClass?: number
): ChordDefinition {
  const normalizedRoot = normalizePitchClass(rootPitchClass);
  const rootBase = resolveRootBaseMidi(normalizedRoot);

  const chordToneOffsets = CHORD_TONE_INTERVALS[quality];
  const tensionOffsets = TENSION_INTERVALS[quality];
  const scaleOffsets = SCALE_INTERVALS[quality];

  // アボイドノート = スケール構成音のうち、コード構成音にもテンションにも
  // 含まれない音。
  const chordAndTensionSet = new Set<number>([...chordToneOffsets, ...tensionOffsets]);
  const avoidOffsets = scaleOffsets.filter((offset) => !chordAndTensionSet.has(offset));

  let chordToneMidis = toAbsoluteMidis(rootBase, chordToneOffsets);
  const tensionMidis = toAbsoluteMidis(rootBase, tensionOffsets);
  const avoidMidis = toAbsoluteMidis(rootBase, avoidOffsets);
  const scalePitchClasses = scaleOffsets.map((offset) => normalizePitchClass(normalizedRoot + offset));

  let chordName = `${ROOT_NAMES[normalizedRoot]}${QUALITY_SUFFIX[quality]}`;
  let effectiveBassPitchClass: number | undefined;

  if (bassPitchClass !== undefined) {
    const normalizedBass = normalizePitchClass(bassPitchClass);
    if (normalizedBass !== normalizedRoot) {
      effectiveBassPitchClass = normalizedBass;
      // ルートを差し替えず、全構成音の下にベース音を追加する（ルートが欠けると
      // 和音が別物になり、当たり音判定でもルートがアボイド扱いになってしまうため）。
      const lowestChordTone = Math.min(...chordToneMidis);
      const bassMidi = snapBelow(lowestChordTone, normalizedBass);
      chordToneMidis = [bassMidi, ...chordToneMidis];
      chordName = `${chordName}/${ROOT_NAMES[normalizedBass]}`;
    }
  }

  return {
    measureIndex,
    rootPitchClass: normalizedRoot,
    quality,
    chordName,
    chordToneMidis,
    tensionMidis,
    avoidMidis,
    scalePitchClasses,
    ...(effectiveBassPitchClass !== undefined ? { bassPitchClass: effectiveBassPitchClass } : {}),
  };
}

/**
 * コード進行全体を指定の半音数だけ移調した新しいChordProgressionを返す
 * （例: ラスサビの+1/+2半音転調）。buildChordDefinitionを使って各小節を
 * 再構築するため、構成音・テンション・アボイド・コード名は常に移調後の
 * ルートに対して正しく算出し直される。
 */
export function transposeChordProgression(progression: ChordProgression, semitones: number): ChordProgression {
  return progression.map((chord) =>
    buildChordDefinition(
      chord.measureIndex,
      chord.rootPitchClass + semitones,
      chord.quality,
      chord.bassPitchClass !== undefined ? chord.bassPitchClass + semitones : undefined,
    ),
  );
}

/**
 * 指定のMIDIノートが、指定コードに対してどの役割を持つかを判定する。
 * 判定順: 和音構成音 → テンション → アボイド → （スケール内だがいずれにも
 * 一致しない場合は実質発生しないが保険として）スケール外。
 */
export function classifyNoteForChord(chord: ChordDefinition, midiPitch: number): NoteRole {
  const pitchClass = normalizePitchClass(midiPitch);

  const chordTonePitchClasses = new Set(chord.chordToneMidis.map(normalizePitchClass));
  if (chordTonePitchClasses.has(pitchClass)) {
    return 'chord-tone';
  }

  const tensionPitchClasses = new Set(chord.tensionMidis.map(normalizePitchClass));
  if (tensionPitchClasses.has(pitchClass)) {
    return 'tension';
  }

  const avoidPitchClasses = new Set(chord.avoidMidis.map(normalizePitchClass));
  if (avoidPitchClasses.has(pitchClass)) {
    return 'avoid';
  }

  const scalePitchClassSet = new Set(chord.scalePitchClasses.map(normalizePitchClass));
  if (!scalePitchClassSet.has(pitchClass)) {
    return 'out-of-scale';
  }

  // スケール内だが上記のいずれにも分類されない場合（理論上は発生しない想定）。
  // 安全側に倒してアボイド扱いとする。
  return 'avoid';
}

// ============================================================================
// 当たり音判定の2層構造（フェーズC: コードスケールの理論的厳密化）
//
// 第1層（最優先◎：コードトーン）はclassifyNoteForChordの最初の判定がキーに
// 関わらず常に適用されるため、追加実装は不要（分数コードのbassPitchClassも
// chordToneMidis[0]に追加済みのため同様に扱われる）。
// 第2層は、キー文脈（keyPitchClass・isMinor）を渡した場合のみ有効になる、
// コードの「機能」（ダイアトニック／セカンダリードミナント／借用和音／
// ハーフディミニッシュ／ディミニッシュ）に応じた軽量コードスケール判定。
// キー文脈を渡さない呼び出し（classifyNoteForChord）は既存のクオリティ別
// 固定スケール判定を維持し、後方互換を保つ。
// ============================================================================

export interface KeyContext {
  keyPitchClass: number;
  isMinor: boolean;
}

export type ChordFunctionLabel =
  | 'diatonic'
  | 'secondary-dominant-minor'
  | 'secondary-dominant-major'
  | 'borrowed-major'
  | 'subdominant-minor'
  | 'half-diminished'
  | 'diminished';

/** メジャーキーの度数（ルートからの半音オフセット）ごとの、ダイアトニックとみなすクオリティ群。 */
const MAJOR_DIATONIC_QUALITIES_BY_OFFSET: Record<number, ChordQuality[]> = {
  0: ['maj', 'maj6', 'maj7', 'maj9'], // I
  2: ['min', 'min6', 'min7', 'min9'], // ii
  4: ['min', 'min6', 'min7', 'min9'], // iii
  5: ['maj', 'maj6', 'maj7', 'maj9'], // IV
  7: ['maj', 'maj6', 'dom7', 'dom9'], // V
  9: ['min', 'min6', 'min7', 'min9'], // vi
  11: ['min7b5', 'dim7'], // vii
};

/** 借用メジャー（bVI/bVII/bIII）のルートオフセット。 */
const BORROWED_MAJOR_OFFSETS = new Set([3, 8, 10]);

/** セカンダリードミナントの解決先が「マイナー系」になるルートオフセット（V7/ii, V7/iii, V7/vi）。 */
const SECONDARY_DOMINANT_MINOR_TARGET_OFFSETS = new Set([2, 4, 9]);

/**
 * コードがキーに対してどういう「機能」を持つかを判定する（メジャーキー基準の簡易実装）。
 * マイナーキーの借用和音判定は対象外とし、常に'diatonic'（＝既存のクオリティ別固定スケールへ
 * フォールバック）を返す（min7=Dorian等、実用上十分な近似のため）。
 */
export function classifyChordFunction(chord: ChordDefinition, keyContext: KeyContext): ChordFunctionLabel {
  if (chord.quality === 'min7b5') return 'half-diminished';
  if (chord.quality === 'dim7') return 'diminished';
  if (keyContext.isMinor) return 'diatonic';

  const offset = normalizePitchClass(chord.rootPitchClass - keyContext.keyPitchClass);
  const expectedQualities = MAJOR_DIATONIC_QUALITIES_BY_OFFSET[offset];
  if (expectedQualities?.includes(chord.quality)) {
    return 'diatonic';
  }

  if (chord.quality === 'dom7' || chord.quality === 'dom9') {
    // ダイアトニックで無いdom7/dom9 = セカンダリードミナント。
    // 解決先（ルートから完全5度下＝半音+5した度数）がii/iii/viならマイナー解決系。
    const targetOffset = normalizePitchClass(offset + 5);
    return SECONDARY_DOMINANT_MINOR_TARGET_OFFSETS.has(targetOffset)
      ? 'secondary-dominant-minor'
      : 'secondary-dominant-major';
  }

  if ((chord.quality === 'min' || chord.quality === 'min6' || chord.quality === 'min7' || chord.quality === 'min9') && offset === 5) {
    return 'subdominant-minor'; // IVm7等
  }

  if (BORROWED_MAJOR_OFFSETS.has(offset)) {
    return 'borrowed-major'; // bVI / bVII / bIII
  }

  // 未分類の組み合わせは安全側に倒し、クオリティ別固定スケールへフォールバックする。
  return 'diatonic';
}

/** HMP5↓（ハーモニックマイナー・パーフェクト5thビロウ、通称オルタード系）の半音オフセット集合。 */
const SECONDARY_DOMINANT_MINOR_SCALE_INTERVALS = [0, 1, 4, 5, 7, 8, 10];
/** リディアンの半音オフセット集合（借用メジャーコード用）。 */
const BORROWED_MAJOR_SCALE_INTERVALS = [0, 2, 4, 6, 7, 9, 11];

/** コードの機能分類から、使用すべきコードスケール（ルートからの半音オフセット集合）を求める。 */
function resolveContextualScaleOffsets(chord: ChordDefinition, functionLabel: ChordFunctionLabel): number[] {
  switch (functionLabel) {
    case 'secondary-dominant-minor':
      return SECONDARY_DOMINANT_MINOR_SCALE_INTERVALS;
    case 'borrowed-major':
      return BORROWED_MAJOR_SCALE_INTERVALS;
    case 'secondary-dominant-major':
    case 'subdominant-minor':
    case 'half-diminished':
    case 'diminished':
    case 'diatonic':
    default:
      // メジャー解決のセカンダリードミナント(V7/IV, V7/V)はミクソリディアンでダイアトニックの
      // dom7と同じスケールになり、サブドミナントマイナー(IVm7)はドリアン、ハーフディミニッシュは
      // ロクリアン、ディミニッシュはコンビネーションディミニッシュ近似となるが、いずれも
      // SCALE_INTERVALS[quality]の既存値と一致するため、個別のテーブルを持たずそのまま使う。
      return SCALE_INTERVALS[chord.quality];
  }
}

/**
 * コード構成音(chordToneOffsets、ルートからの半音オフセット)から見て短9度（半音）上に
 * あるスケール音を「アボイドノート」として検出する（例: メジャーコードの完全4度、
 * マイナーコードの短6度等）。
 */
function computeAvoidOffsetsFromScale(chordToneOffsets: number[], scaleOffsets: number[]): Set<number> {
  const chordToneSet = new Set(chordToneOffsets.map(normalizePitchClass));
  const avoid = new Set<number>();
  for (const scaleOffset of scaleOffsets) {
    const semitoneBelow = normalizePitchClass(scaleOffset - 1);
    if (chordToneSet.has(semitoneBelow)) {
      avoid.add(scaleOffset);
    }
  }
  return avoid;
}

/**
 * キー文脈（keyContext）を考慮した当たり音判定（2層構造）。
 * 第1層: キーに関わらず、コード構成音（分数コードのbassPitchClass含む）は常に
 *   最優先でchord-toneとする。
 * 第2層: ダイアトニックコードはキーのダイアトニックスケール＋短9度アボイド自動検出、
 *   非ダイアトニックコード（セカンダリードミナント・借用和音等）はルート・クオリティ・
 *   解決先から機能別の軽量コードスケールを割り当てる。
 * keyContextを渡さない場合はclassifyNoteForChord（既存のクオリティ別固定判定）と
 * 完全に同じ結果を返す。
 */
export function classifyNoteForChordInKey(
  chord: ChordDefinition,
  midiPitch: number,
  keyContext?: KeyContext,
): NoteRole {
  if (!keyContext) {
    return classifyNoteForChord(chord, midiPitch);
  }

  const pitchClass = normalizePitchClass(midiPitch);

  const chordTonePitchClasses = new Set(chord.chordToneMidis.map(normalizePitchClass));
  if (chordTonePitchClasses.has(pitchClass)) {
    return 'chord-tone';
  }

  const functionLabel = classifyChordFunction(chord, keyContext);
  const scaleOffsets = resolveContextualScaleOffsets(chord, functionLabel);
  const relativeOffset = normalizePitchClass(pitchClass - chord.rootPitchClass);

  if (!scaleOffsets.includes(relativeOffset)) {
    return 'out-of-scale';
  }

  const chordToneOffsetsRelative = chord.chordToneMidis.map((m) => normalizePitchClass(normalizePitchClass(m) - chord.rootPitchClass));
  const avoidOffsets = computeAvoidOffsetsFromScale(chordToneOffsetsRelative, scaleOffsets);
  if (avoidOffsets.has(relativeOffset)) {
    return 'avoid';
  }

  return 'tension';
}
