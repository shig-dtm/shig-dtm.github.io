// ============================================================================
// guide/tools/key-finder/logic.ts
// キー判定ツールの計算部分（DOM を使わない純粋な関数だけを置く）。
//
// 判定の考え方（ページ本文の「判定のしくみ」と対応させている）:
//   1. コード名を読み取り、ルートと構成音（三和音＋7th／6th）を求める。テンションと分数コードのベース音は点数に使わない
//   2. 24キー（長調12・自然短音階の短調12）それぞれについて、各コードを次の順に分類して点数を付ける
//        ダイアトニックコード（構成音がすべてキーの音階内）          … 3点
//        短調の V・V7・VIIdim（和声的短音階のドミナント）            … 3点
//        ブルースの I7・IV7（I7 と IV7 が両方ある場合）              … 3点
//        セカンダリードミナント（次のコードへ解決すれば +0.5）       … 1.5点
//        借用和音（構成音がすべて同主調の音階内）                     … 1.5点
//        それ以外でルートが音階内／経過的なディミニッシュ             … 0.5点
//        ルートも音階外                                              … -1点
//   3. 手がかりの加点: 最初のコードがトニック +2、最後のコードがトニック +2、
//      両方なら さらに +3、そのキーのドミナント（V／V7）がある +2.5、V→I の解決1回ごとに +1.5
//   4. 当てはまり度 = 合計点 ÷（3点×コード数＋9.5点）。100% を上限にする
// ============================================================================

const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];

const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
const MINOR_SCALE = [0, 2, 3, 5, 7, 8, 10];
const HARMONIC_MINOR_SCALE = [0, 2, 3, 5, 7, 8, 11];

export type Mode = 'major' | 'minor';

// ---------------------------------------------------------------------------
// 音名
// ---------------------------------------------------------------------------

export interface Spelling {
  /** 幹音（0=C … 6=B） */
  letter: number;
  /** 変化記号（-1=♭, 1=♯ など） */
  accidental: number;
}

export function accidentalText(accidental: number): string {
  if (accidental > 0) return '♯'.repeat(accidental);
  if (accidental < 0) return '♭'.repeat(-accidental);
  return '';
}

export function spellingName(s: Spelling): string {
  return LETTERS[s.letter] + accidentalText(s.accidental);
}

export function pitchClassOf(s: Spelling): number {
  return (((NATURAL_PC[s.letter] + s.accidental) % 12) + 12) % 12;
}

/**
 * 主音から letterSteps 個先の幹音で、主音から semitones 半音上の音を綴る。
 * ダブルシャープ／ダブルフラットになる場合は隣の幹音の異名同音に直す（読みやすさ優先）。
 */
export function spellFrom(tonic: Spelling, letterSteps: number, semitones: number): Spelling {
  const target = (((pitchClassOf(tonic) + semitones) % 12) + 12) % 12;
  const diffFrom = (l: number) => ((((target - NATURAL_PC[l]) % 12) + 18) % 12) - 6;
  let letter = (tonic.letter + letterSteps) % 7;
  let diff = diffFrom(letter);
  if (Math.abs(diff) >= 2) {
    letter = (letter + (diff < 0 ? 6 : 1)) % 7;
    diff = diffFrom(letter);
  }
  return { letter, accidental: diff };
}

// ---------------------------------------------------------------------------
// キー
// ---------------------------------------------------------------------------

export interface Key {
  tonic: number;
  mode: Mode;
  spelling: Spelling;
}

/** 長調の主音の綴り（ピッチクラス順。DTMでよく使われる綴り） */
const MAJOR_TONICS: Spelling[] = [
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

/** 短調の主音の綴り（ピッチクラス順） */
const MINOR_TONICS: Spelling[] = [
  { letter: 0, accidental: 0 }, // Cm
  { letter: 0, accidental: 1 }, // C♯m
  { letter: 1, accidental: 0 }, // Dm
  { letter: 2, accidental: -1 }, // E♭m
  { letter: 2, accidental: 0 }, // Em
  { letter: 3, accidental: 0 }, // Fm
  { letter: 3, accidental: 1 }, // F♯m
  { letter: 4, accidental: 0 }, // Gm
  { letter: 4, accidental: 1 }, // G♯m
  { letter: 5, accidental: 0 }, // Am
  { letter: 6, accidental: -1 }, // B♭m
  { letter: 6, accidental: 0 }, // Bm
];

export function makeKey(tonic: number, mode: Mode): Key {
  const t = ((tonic % 12) + 12) % 12;
  return { tonic: t, mode, spelling: (mode === 'major' ? MAJOR_TONICS : MINOR_TONICS)[t] };
}

export const ALL_KEYS: Key[] = [
  ...MAJOR_TONICS.map((_, i) => makeKey(i, 'major')),
  ...MINOR_TONICS.map((_, i) => makeKey(i, 'minor')),
];

/** 例: 「C メジャー」「A マイナー」 */
export function keyName(key: Key): string {
  return `${spellingName(key.spelling)} ${key.mode === 'major' ? 'メジャー' : 'マイナー'}`;
}

/** 例: C → 「C」, A マイナー → 「Am」 */
export function keyShortName(key: Key): string {
  return spellingName(key.spelling) + (key.mode === 'minor' ? 'm' : '');
}

const JA_LETTERS = ['ハ', 'ニ', 'ホ', 'ヘ', 'ト', 'イ', 'ロ'];

/** 日本語の調名。例: E♭ メジャー → 「変ホ長調」, C♯ マイナー → 「嬰ハ短調」 */
export function japaneseKeyName(key: Key): string {
  const acc = key.spelling.accidental > 0 ? '嬰' : key.spelling.accidental < 0 ? '変' : '';
  return `${acc}${JA_LETTERS[key.spelling.letter]}${key.mode === 'major' ? '長調' : '短調'}`;
}

/** 平行調（同じ調号のもう一方の調） */
export function relativeKey(key: Key): Key {
  return key.mode === 'major' ? makeKey(key.tonic + 9, 'minor') : makeKey(key.tonic + 3, 'major');
}

/** 調号。正の数は ♯ の数、負の数は ♭ の数 */
export function keySignature(key: Key): number {
  const major = key.mode === 'major' ? key : relativeKey(key);
  // 五度圏上の位置（C=0, G=1 … F=-1, B♭=-2 …）。綴りから決める
  const ORDER = [0, 2, 4, -1, 1, 3, 5]; // C D E F G A B の幹音のときの ♯ の数
  return ORDER[major.spelling.letter] + major.spelling.accidental * 7;
}

export function keySignatureText(key: Key): string {
  const n = keySignature(key);
  if (n === 0) return '♯・♭なし';
  return n > 0 ? `♯${n}つ` : `♭${-n}つ`;
}

// ---------------------------------------------------------------------------
// コードの読み取り
// ---------------------------------------------------------------------------

export type Triad = 'maj' | 'min' | 'dim' | 'aug' | 'sus4' | 'sus2' | 'power';
export type Seventh = 'none' | 'maj7' | 'dom7' | 'dim7' | 'six';

export interface Chord {
  /** 入力された文字列（区切りを除いたもの） */
  input: string;
  root: number;
  rootSpelling: Spelling;
  triad: Triad;
  seventh: Seventh;
  flatFive: boolean;
  /** テンション（根音からの半音数。表示用で、判定には使わない） */
  tensions: number[];
  add9: boolean;
  bass: number | null;
  bassSpelling: Spelling | null;
  /** 判定に使う構成音（根音からの半音数） */
  tones: number[];
}

export interface ParseResult {
  chords: Chord[];
  /** 読み取れなかった文字列 */
  errors: string[];
}

const NOTE_RE = /^([A-Ga-g])([#♯b♭]*)/;

function parseNote(text: string): { spelling: Spelling; length: number } | null {
  const m = NOTE_RE.exec(text);
  if (!m) return null;
  const letter = LETTERS.indexOf(m[1].toUpperCase() as (typeof LETTERS)[number]);
  let accidental = 0;
  for (const ch of m[2]) accidental += ch === '#' || ch === '♯' ? 1 : -1;
  if (Math.abs(accidental) > 2) return null;
  return { spelling: { letter, accidental }, length: m[0].length };
}

/** 全角の英数字・記号を半角にそろえる */
function normalizeWidth(text: string): string {
  return text
    .replace(/[Ａ-Ｚａ-ｚ０-９＃（）＋－／，]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[　]/g, ' ')
    .replace(/[−–—ー]/g, '-');
}

/** 入力文字列をコードごとの文字列に分ける */
export function splitChordText(text: string): string[] {
  const s = normalizeWidth(text)
    // m7-5 / 7(-9) などの「-」はフラットの意味なので、区切りと区別するため先に置き換える
    .replace(/([0-9(,])-(5|9|13)/g, '$1b$2');
  return s
    .split(/[\s|,、。→>⇒\-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0 && !/^[%.]+$/.test(t));
}

interface QualityParts {
  triad: Triad;
  seventh: Seventh;
  flatFive: boolean;
  sharpFive: boolean;
  tensions: number[];
  add9: boolean;
}

const TENSION_SEMITONES: Record<string, number> = {
  b9: 1, '9': 2, '#9': 3, '11': 5, '#11': 6, b13: 8, '13': 9, b5: 6, '#5': 8,
};

/** コード名のルートより後ろ（クオリティ）を読み取る。読めなければ null */
export function parseQuality(text: string): QualityParts | null {
  let s = text
    .replace(/♯/g, '#')
    .replace(/♭/g, 'b')
    .replace(/△/g, 'M')
    .replace(/[Øø]7?/g, 'm7b5')
    .replace(/[°º]/g, 'dim')
    .replace(/[()\[\],\s]/g, '');
  const q: QualityParts = { triad: 'maj', seventh: 'none', flatFive: false, sharpFive: false, tensions: [], add9: false };
  let extension = 0; // 9 / 11 / 13 と書かれた場合（7th を含む）

  const take = (re: RegExp): RegExpExecArray | null => {
    const m = re.exec(s);
    if (m) s = s.slice(m[0].length);
    return m;
  };

  // 三和音の種類
  let m: RegExpExecArray | null;
  if ((m = take(/^(mM|mmaj|mMaj|minmaj|minMaj)(7|9|11|13)?/))) {
    q.triad = 'min';
    q.seventh = 'maj7';
    if (m[2] && m[2] !== '7') extension = Number(m[2]);
  } else if (take(/^(dim|o)7/)) {
    q.triad = 'dim';
    q.seventh = 'dim7';
  } else if (take(/^(dim|o)/)) {
    q.triad = 'dim';
  } else if (take(/^(aug|\+)/)) {
    q.triad = 'aug';
  } else if (take(/^(min|mi|m|-)(?!aj)/)) {
    q.triad = 'min';
  }

  // 7th・6th・拡張
  if (q.seventh === 'none') {
    if ((m = take(/^(maj|Maj|MAJ|M|Ma)(7|9|11|13)/))) {
      q.seventh = 'maj7';
      if (m[2] !== '7') extension = Number(m[2]);
    } else if (take(/^(maj|Maj|MAJ|M)(?![0-9])/)) {
      // CM・Cmaj は長三和音
    } else if (take(/^6\/?9/)) {
      q.seventh = 'six';
      q.tensions.push(2);
    } else if (take(/^6/)) {
      q.seventh = 'six';
    } else if ((m = take(/^(7|9|11|13)/))) {
      q.seventh = q.triad === 'dim' ? 'dim7' : 'dom7';
      if (m[1] !== '7') extension = Number(m[1]);
    } else if (take(/^5(?![0-9])/)) {
      if (q.triad !== 'maj') return null;
      q.triad = 'power';
    }
  } else if ((m = take(/^(7|9|11|13)/))) {
    if (m[1] !== '7') extension = Number(m[1]);
  }
  if (extension >= 9) q.tensions.push(2);
  if (extension >= 11 && q.triad !== 'maj') q.tensions.push(5);
  if (extension === 13) q.tensions.push(9);

  // sus・add・変化音
  while (s.length > 0) {
    if (take(/^sus4?/)) {
      if (q.triad !== 'maj') return null;
      q.triad = 'sus4';
    } else if (take(/^sus2/)) {
      if (q.triad !== 'maj') return null;
      q.triad = 'sus2';
    } else if (take(/^add(9|2)/)) {
      q.add9 = true;
    } else if (take(/^add(11|4)/)) {
      q.tensions.push(5);
    } else if (take(/^(-5|b5)/)) {
      q.flatFive = true;
    } else if (take(/^(\+5|#5|aug)/)) {
      q.sharpFive = true;
    } else if ((m = take(/^(b9|#9|#11|b13|9|11|13)/))) {
      q.tensions.push(TENSION_SEMITONES[m[1]]);
    } else if (take(/^omit[35]|^no[35]/)) {
      // 省略音は判定に影響させない
    } else {
      return null;
    }
  }
  if (q.triad === 'min' && q.flatFive && q.seventh === 'dom7') {
    q.triad = 'dim'; // m7(♭5) は減三和音＋短7度
    q.flatFive = false;
  }
  if (q.sharpFive && q.triad === 'maj') {
    q.triad = 'aug';
    q.sharpFive = false;
  }
  q.tensions = [...new Set(q.tensions)].sort((a, b) => a - b);
  return q;
}

const TRIAD_TONES: Record<Triad, number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus4: [0, 5, 7],
  sus2: [0, 2, 7],
  power: [0, 7],
};

function chordTones(q: QualityParts): number[] {
  let tones = [...TRIAD_TONES[q.triad]];
  if (q.flatFive) tones = tones.map((t) => (t === 7 ? 6 : t));
  if (q.sharpFive) tones = tones.map((t) => (t === 7 ? 8 : t));
  if (q.seventh === 'maj7') tones.push(11);
  if (q.seventh === 'dom7') tones.push(10);
  if (q.seventh === 'dim7') tones.push(9);
  if (q.seventh === 'six') tones.push(9);
  return tones;
}

/** コード名を1つ読み取る。読めなければ null */
export function parseChord(text: string): Chord | null {
  const raw = normalizeWidth(text.trim());
  const root = parseNote(raw);
  if (!root) return null;
  let rest = raw.slice(root.length);
  let bass: { spelling: Spelling } | null = null;
  const slash = rest.lastIndexOf('/');
  if (slash >= 0) {
    const after = rest.slice(slash + 1);
    const b = parseNote(after);
    if (b && b.length === after.length) {
      bass = b;
      rest = rest.slice(0, slash);
    } else if (!/^6\/9$/.test(rest.replace(/[()]/g, '').slice(-3))) {
      return null;
    }
  }
  const q = parseQuality(rest);
  if (!q) return null;
  return {
    input: raw,
    root: pitchClassOf(root.spelling),
    rootSpelling: root.spelling,
    triad: q.triad,
    seventh: q.seventh,
    flatFive: q.flatFive,
    tensions: q.tensions,
    add9: q.add9,
    bass: bass ? pitchClassOf(bass.spelling) : null,
    bassSpelling: bass ? bass.spelling : null,
    tones: chordTones(q),
  };
}

export function parseProgression(text: string): ParseResult {
  const chords: Chord[] = [];
  const errors: string[] = [];
  for (const token of splitChordText(text)) {
    const c = parseChord(token);
    if (c) chords.push(c);
    else errors.push(token);
  }
  return { chords, errors };
}

const TENSION_TEXT: Record<number, string> = { 1: '♭9', 2: '9', 3: '♯9', 5: '11', 6: '♯11', 8: '♭13', 9: '13' };

/** クオリティの表記（日本でよく使う書き方: M7, m7(♭5), 7(9) など） */
export function qualitySuffix(c: Pick<Chord, 'triad' | 'seventh' | 'flatFive' | 'tensions' | 'add9'>): string {
  let s = '';
  if (c.triad === 'dim' && c.seventh === 'dom7') s = 'm7(♭5)';
  else if (c.triad === 'dim') s = c.seventh === 'dim7' ? 'dim7' : 'dim';
  else if (c.triad === 'power') s = '5';
  else {
    if (c.triad === 'min') s += 'm';
    if (c.triad === 'aug') s += 'aug';
    if (c.seventh === 'maj7') s += 'M7';
    else if (c.seventh === 'dom7') s += '7';
    else if (c.seventh === 'six') s += '6';
    if (c.triad === 'sus4') s += 'sus4';
    if (c.triad === 'sus2') s += 'sus2';
  }
  const tensions = c.tensions.map((t) => TENSION_TEXT[t]).filter(Boolean);
  if (c.flatFive && !(c.triad === 'dim')) tensions.unshift('♭5');
  if (tensions.length > 0) s += `(${tensions.join(',')})`;
  if (c.add9) s += 'add9';
  return s;
}

/** 入力されたとおりの綴りでのコード名（記号は ♯／♭ にそろえる） */
export function chordDisplayName(c: Chord): string {
  const bass = c.bassSpelling ? `/${spellingName(c.bassSpelling)}` : '';
  return spellingName(c.rootSpelling) + qualitySuffix(c) + bass;
}

// ---------------------------------------------------------------------------
// 度数と綴り
// ---------------------------------------------------------------------------

const DEGREE_ROMAN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♭V', 'V', '♭VI', 'VI', '♭VII', 'VII'];
const DEGREE_LETTER_STEPS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];

function isDiminishedLike(c: Pick<Chord, 'triad'>): boolean {
  return c.triad === 'dim';
}

/** 主音からの半音数に対応するローマ数字。♭V のディミニッシュ系は ♯IV と書く */
export function degreeRoman(semitones: number, c?: Pick<Chord, 'triad'>): string {
  const d = ((semitones % 12) + 12) % 12;
  if (d === 6 && c && isDiminishedLike(c)) return '♯IV';
  return DEGREE_ROMAN[d];
}

function degreeLetterSteps(semitones: number, c?: Pick<Chord, 'triad'>): number {
  const d = ((semitones % 12) + 12) % 12;
  if (d === 6 && c && isDiminishedLike(c)) return 3;
  return DEGREE_LETTER_STEPS[d];
}

function spellingInKey(key: Key, pc: number, c?: Pick<Chord, 'triad'>): Spelling {
  const rel = (((pc - key.tonic) % 12) + 12) % 12;
  return spellFrom(key.spelling, degreeLetterSteps(rel, c), rel);
}

/** キーの調号に合わせた音名（例: E♭ メジャーで G♯ → A♭） */
export function spellInKey(key: Key, pc: number, c?: Pick<Chord, 'triad'>): string {
  return spellingName(spellingInKey(key, pc, c));
}

/** 分数コードのベース音を、根音からの音程（3度・5度・7度など）に合わせて綴るための幹音の数 */
const BASS_LETTER_STEPS = [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6];

/** キーの調号に合わせたコード名（例: E♭ メジャーで G♯M7 → A♭M7。ベース音はコードの根音に合わせて綴る） */
export function chordNameInKey(key: Key, c: Chord): string {
  const root = spellingInKey(key, c.root, c);
  let bass = '';
  if (c.bass !== null) {
    const interval = (((c.bass - c.root) % 12) + 12) % 12;
    const steps = interval === 8 && c.triad === 'aug' ? 4 : BASS_LETTER_STEPS[interval];
    bass = `/${spellingName(spellFrom(root, steps, interval))}`;
  }
  return spellingName(root) + qualitySuffix(c) + bass;
}

export function degreeLabel(key: Key, c: Chord): string {
  return degreeRoman(c.root - key.tonic, c) + qualitySuffix(c);
}

// ---------------------------------------------------------------------------
// ダイアトニックコード
// ---------------------------------------------------------------------------

export interface DiatonicChord {
  degree: string;
  triadName: string;
  triadDegree: string;
  seventhName: string;
  seventhDegree: string;
  role: string;
}

const MAJOR_FUNCTIONS = ['トニック', 'サブドミナント', 'トニック（代理）', 'サブドミナント', 'ドミナント', 'トニック（代理）', 'ドミナント（代理）'];
const MINOR_FUNCTIONS = ['トニック', 'サブドミナント', 'トニック（代理）', 'サブドミナント', 'ドミナント（ナチュラルマイナー）', 'サブドミナント（代理）', 'ドミナント（代理）'];

function stackChord(scale: number[], index: number, size: 3 | 4): Pick<Chord, 'triad' | 'seventh' | 'flatFive' | 'tensions' | 'add9'> & { root: number } {
  const at = (k: number) => {
    const i = index + k;
    return scale[i % 7] + (i >= 7 ? 12 : 0) - scale[index];
  };
  const third = at(2);
  const fifth = at(4);
  const seventh = at(6);
  const triad: Triad = third === 4 ? (fifth === 8 ? 'aug' : 'maj') : fifth === 6 ? 'dim' : 'min';
  let sev: Seventh = 'none';
  if (size === 4) sev = seventh === 11 ? 'maj7' : seventh === 10 ? 'dom7' : 'dim7';
  return { root: scale[index], triad, seventh: sev, flatFive: false, tensions: [], add9: false };
}

/** キーのダイアトニックコード（三和音と4和音）。短調は自然短音階で作る */
export function diatonicChords(key: Key): DiatonicChord[] {
  const scale = key.mode === 'major' ? MAJOR_SCALE : MINOR_SCALE;
  const funcs = key.mode === 'major' ? MAJOR_FUNCTIONS : MINOR_FUNCTIONS;
  return scale.map((rel, i) => {
    const t = stackChord(scale, i, 3);
    const s = stackChord(scale, i, 4);
    const rootName = spellingName(spellFrom(key.spelling, i, rel));
    return {
      degree: degreeRoman(rel),
      triadName: rootName + qualitySuffix(t),
      triadDegree: degreeRoman(rel) + qualitySuffix(t),
      seventhName: rootName + qualitySuffix(s),
      seventhDegree: degreeRoman(rel) + qualitySuffix(s),
      role: funcs[i],
    };
  });
}

// ---------------------------------------------------------------------------
// 判定
// ---------------------------------------------------------------------------

export type Category = 'diatonic' | 'harmonic' | 'blues' | 'secondary' | 'borrowed' | 'passing' | 'chromatic' | 'outside';

export interface ChordAnalysis {
  chord: Chord;
  /** キーの調号に合わせた綴り */
  nameInKey: string;
  degree: string;
  category: Category;
  role: string;
  points: number;
}

export interface Bonus {
  label: string;
  points: number;
}

export interface KeyResult {
  key: Key;
  score: number;
  /** 当てはまり度（0〜1） */
  fit: number;
  analyses: ChordAnalysis[];
  bonuses: Bonus[];
}

export const POINTS = {
  diatonic: 3,
  harmonic: 3,
  blues: 3,
  secondary: 1.5,
  secondaryResolved: 0.5,
  borrowed: 1.5,
  passing: 0.5,
  chromatic: 0.5,
  outside: -1,
  firstTonic: 2,
  lastTonic: 2,
  bothTonic: 3,
  dominantPresent: 2.5,
  resolution: 1.5,
} as const;

const IDEAL_BONUS = POINTS.firstTonic + POINTS.lastTonic + POINTS.bothTonic + POINTS.dominantPresent;

function relTones(key: Key, c: Chord): number[] {
  return c.tones.map((t) => (((c.root - key.tonic + t) % 12) + 12) % 12);
}

function allIn(tones: number[], scale: number[]): boolean {
  return tones.every((t) => scale.includes(t));
}

function rel(key: Key, pc: number): number {
  return (((pc - key.tonic) % 12) + 12) % 12;
}

/** ドミナントとして働く形（長三和音、またはその7th。sus4 の 7th も含める） */
function isDominantShape(c: Chord): boolean {
  return (c.triad === 'maj' || (c.triad === 'sus4' && c.seventh === 'dom7')) && (c.seventh === 'none' || c.seventh === 'dom7') && !c.flatFive;
}

function isDom7(c: Chord): boolean {
  return c.triad === 'maj' && c.seventh === 'dom7';
}

/** そのキーのトニックコードか（長調なら長三和音系、短調なら短三和音系で、ルートが主音） */
function isTonicChord(key: Key, c: Chord): boolean {
  if (rel(key, c.root) !== 0) return false;
  if (key.mode === 'major') return c.triad === 'maj' || c.triad === 'sus4' || c.triad === 'sus2' || c.triad === 'power';
  return c.triad === 'min' || c.triad === 'power';
}

/** セカンダリードミナントの行き先（キーの中の主要なコード） */
const SECONDARY_TARGETS: Record<Mode, Record<number, string>> = {
  major: { 2: 'IIm', 4: 'IIIm', 5: 'IV', 7: 'V', 9: 'VIm' },
  minor: { 3: '♭III', 5: 'IVm', 7: 'V', 8: '♭VI', 10: '♭VII' },
};

function classify(key: Key, c: Chord, next: Chord | null, bluesContext: boolean): Omit<ChordAnalysis, 'chord' | 'nameInKey' | 'degree'> {
  const tones = relTones(key, c);
  const r = rel(key, c.root);
  const scale = key.mode === 'major' ? MAJOR_SCALE : MINOR_SCALE;
  const parallel = key.mode === 'major' ? MINOR_SCALE : MAJOR_SCALE;

  if (allIn(tones, scale)) {
    const i = scale.indexOf(r);
    const role = (key.mode === 'major' ? MAJOR_FUNCTIONS : MINOR_FUNCTIONS)[i];
    return { category: 'diatonic', role, points: POINTS.diatonic };
  }
  if (key.mode === 'minor' && (r === 7 || r === 11) && allIn(tones, HARMONIC_MINOR_SCALE)) {
    return {
      category: 'harmonic',
      role: r === 7 ? 'ドミナント（和声的短音階）' : 'ドミナント（代理・和声的短音階）',
      points: POINTS.harmonic,
    };
  }
  if (key.mode === 'major' && isDom7(c) && (r === 0 || r === 5)) {
    if (bluesContext) {
      return { category: 'blues', role: r === 0 ? 'トニック（ブルースの I7）' : 'サブドミナント（ブルースの IV7）', points: POINTS.blues };
    }
    if (r === 5) {
      return { category: 'chromatic', role: 'ノンダイアトニック（ブルース風の IV7）', points: POINTS.chromatic };
    }
  }
  // 短調の IV（長三和音）は「ドリアンの IV」として借用和音側で扱う
  if (isDominantShape(c) && !(key.mode === 'minor' && r === 5 && c.seventh === 'none')) {
    const target = (r + 5) % 12;
    const targetLabel = SECONDARY_TARGETS[key.mode][target];
    if (targetLabel) {
      const resolved = next !== null && rel(key, next.root) === target;
      return {
        category: 'secondary',
        role: `セカンダリードミナント（${targetLabel}行き）`,
        points: POINTS.secondary + (resolved ? POINTS.secondaryResolved : 0),
      };
    }
  }
  if (allIn(tones, parallel)) {
    let role = key.mode === 'major' ? '借用和音（同主短調から）' : '借用和音（同主長調から）';
    if (key.mode === 'major' && r === 5 && c.triad === 'min') role = '借用和音（サブドミナントマイナー）';
    return { category: 'borrowed', role, points: POINTS.borrowed };
  }
  if (c.seventh === 'dim7' || (c.triad === 'dim' && c.seventh === 'none')) {
    return { category: 'passing', role: 'ディミニッシュ（経過和音）', points: POINTS.passing };
  }
  if (scale.includes(r)) {
    return { category: 'chromatic', role: 'ノンダイアトニック（キーの外の音を含む）', points: POINTS.chromatic };
  }
  return { category: 'outside', role: 'キーの外のコード（転調の可能性）', points: POINTS.outside };
}

/** 1つのキーについて、コード進行の当てはまり具合を計算する */
export function scoreKey(key: Key, chords: Chord[]): KeyResult {
  const n = chords.length;
  const bluesContext =
    key.mode === 'major' &&
    chords.some((c) => isDom7(c) && rel(key, c.root) === 0) &&
    chords.some((c) => isDom7(c) && rel(key, c.root) === 5);

  const analyses: ChordAnalysis[] = chords.map((c, i) => {
    // ループ再生を想定して、最後のコードの次は最初のコードとみなす
    const next = n > 1 ? chords[(i + 1) % n] : null;
    return { chord: c, nameInKey: chordNameInKey(key, c), degree: degreeLabel(key, c), ...classify(key, c, next, bluesContext) };
  });

  const bonuses: Bonus[] = [];
  if (n > 0 && isTonicChord(key, chords[0])) bonuses.push({ label: '最初のコードがトニック', points: POINTS.firstTonic });
  if (n > 1 && isTonicChord(key, chords[n - 1])) bonuses.push({ label: '最後のコードがトニック', points: POINTS.lastTonic });
  if (n > 2 && isTonicChord(key, chords[0]) && isTonicChord(key, chords[n - 1])) {
    bonuses.push({ label: 'トニックで始まりトニックで終わる', points: POINTS.bothTonic });
  }
  const isKeyDominant = (c: Chord) => rel(key, c.root) === 7 && isDominantShape(c);
  if (chords.some(isKeyDominant)) bonuses.push({ label: 'ドミナント（V・V7）がある', points: POINTS.dominantPresent });
  let resolutions = 0;
  for (let i = 0; i < n && n > 1; i++) {
    const next = chords[(i + 1) % n];
    if (i === n - 1 && n < 3) break;
    if (isKeyDominant(chords[i]) && isTonicChord(key, next)) resolutions++;
  }
  if (resolutions > 0) {
    bonuses.push({ label: `ドミナント→トニックの解決（${resolutions}回）`, points: POINTS.resolution * resolutions });
  }

  const score = analyses.reduce((s, a) => s + a.points, 0) + bonuses.reduce((s, b) => s + b.points, 0);
  const ideal = POINTS.diatonic * n + IDEAL_BONUS;
  const fit = n === 0 ? 0 : Math.max(0, Math.min(1, score / ideal));
  return { key, score, fit, analyses, bonuses };
}

/** 24キーすべてを点数の高い順に並べる。同点なら長調、調号の少ないキーを先にする */
export function rankKeys(chords: Chord[]): KeyResult[] {
  if (chords.length === 0) return [];
  return ALL_KEYS.map((k) => scoreKey(k, chords)).sort(
    (a, b) =>
      b.score - a.score ||
      (a.key.mode === b.key.mode ? 0 : a.key.mode === 'major' ? -1 : 1) ||
      Math.abs(keySignature(a.key)) - Math.abs(keySignature(b.key)),
  );
}

/** 文字列から直接判定する（テストやツール画面から使う） */
export function findKey(text: string): { parsed: ParseResult; ranking: KeyResult[] } {
  const parsed = parseProgression(text);
  return { parsed, ranking: rankKeys(parsed.chords) };
}
