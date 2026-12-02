// ============================================================================
// guide/theory.ts
// 解説ページ（静的HTML）用の、キーごとのコード名の綴りを求める小さな音楽理論ユーティリティ。
// アプリ本体（src/lib/theory）はピッチクラス（0-11）で扱うため綴り（B♭かA♯か）を持たないが、
// 解説記事では「F メジャーなら B♭」のように正しい綴りで表を出したいので、
// 長音階の度数から幹音（C〜B）を決め、そこからの半音差で ♯／♭ を付ける方式で綴る。
// ============================================================================

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_SCALE_STEPS = [0, 2, 4, 5, 7, 9, 11];

export interface MajorKey {
  /** 主音の幹音（0=C … 6=B） */
  letter: number;
  /** 主音の変化記号（-1=♭, 0=なし, 1=♯） */
  accidental: number;
}

/** 解説の表に載せる12キー（DTMでよく使われる綴りを採用） */
export const TWELVE_MAJOR_KEYS: MajorKey[] = [
  { letter: 0, accidental: 0 }, // C
  { letter: 1, accidental: -1 }, // D♭
  { letter: 1, accidental: 0 }, // D
  { letter: 2, accidental: -1 }, // E♭
  { letter: 2, accidental: 0 }, // E
  { letter: 3, accidental: 0 }, // F
  { letter: 3, accidental: 1 }, // F♯
  { letter: 4, accidental: 0 }, // G
  { letter: 5, accidental: -1 }, // A♭
  { letter: 5, accidental: 0 }, // A
  { letter: 6, accidental: -1 }, // B♭
  { letter: 6, accidental: 0 }, // B
];

function accidentalSymbol(accidental: number): string {
  if (accidental > 0) return '♯'.repeat(accidental);
  if (accidental < 0) return '♭'.repeat(-accidental);
  return '';
}

export function keyName(key: MajorKey): string {
  return LETTERS[key.letter] + accidentalSymbol(key.accidental);
}

/** 平行調（同じ調号の短調）の名前。例: C → Am */
export function relativeMinorName(key: MajorKey): string {
  return spellDegree(key, 5) + 'm';
}

/**
 * 長音階の度数（0=I … 6=VII）の音を、そのキーの調号に沿った綴りで返す。
 * 例: spellDegree(F, 3) → "B♭"
 */
export function spellDegree(key: MajorKey, degree: number, alter = 0): string {
  let letter = (key.letter + degree) % 7;
  const tonicPc = NATURAL_PC[key.letter] + key.accidental;
  const targetPc = (((tonicPc + MAJOR_SCALE_STEPS[degree] + alter) % 12) + 12) % 12;
  // 幹音からの差を -6〜+5 の範囲に正規化して変化記号の数にする
  const diffFrom = (l: number) => ((((targetPc - NATURAL_PC[l]) % 12) + 18) % 12) - 6;
  let diff = diffFrom(letter);
  // ♭VI などキーの外の度数で生じるダブルフラット／ダブルシャープ（例: D♭キーの♭VI = B♭♭）は
  // 読みにくいので、隣の幹音を使った異名同音（A）に綴り直す
  if (Math.abs(diff) >= 2) {
    letter = (letter + (diff < 0 ? 6 : 1)) % 7;
    diff = diffFrom(letter);
  }
  return LETTERS[letter] + accidentalSymbol(diff);
}

export type GuideChordQuality = 'maj' | 'min' | 'maj7' | 'dom7' | 'min7' | 'dim' | 'm7b5' | 'min9' | 'maj9';

const QUALITY_SUFFIX: Record<GuideChordQuality, string> = {
  maj: '',
  min: 'm',
  maj7: 'M7',
  dom7: '7',
  min7: 'm7',
  dim: 'dim',
  m7b5: 'm7(♭5)',
  min9: 'm9',
  maj9: 'M9',
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export interface ProgressionStep {
  /** 長音階の度数（0=I … 6=VII）。ルートはすべてそのキーの音階上の音 */
  degree: number;
  quality: GuideChordQuality;
  /** キーの外の度数にする場合の半音の変化（-1 = ♭VI のような♭度数） */
  alter?: number;
}

/** 度数表記（日本でよく使われる「IVM7」「VIm」形式） */
export function degreeLabel(step: ProgressionStep): string {
  const prefix = step.alter ? (step.alter < 0 ? '♭' : '♯') : '';
  return prefix + ROMAN[step.degree] + QUALITY_SUFFIX[step.quality];
}

export function chordName(key: MajorKey, step: ProgressionStep): string {
  return spellDegree(key, step.degree, step.alter ?? 0) + QUALITY_SUFFIX[step.quality];
}
