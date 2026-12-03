// ============================================================================
// guide/tools/scale-chart/logic.ts
// スケール・コード早見表の計算（DOM を使わない純粋な処理）。
//
// 綴りは guide/theory.ts と同じく「幹音（C〜B）を先に決め、半音差で ♯／♭ を付ける」方式。
// 7音のスケールでは主音から順に幹音を1つずつ使うので、F♯メジャーの7番目は F ではなく E♯ になる。
// 度数は「同じ主音のメジャースケール」を基準に、そこから半音下げた音を ♭、上げた音を ♯ で表す
// （例: ナチュラルマイナーは 1 2 ♭3 4 5 ♭6 ♭7、コードは Im IIdim ♭III …）。
// ============================================================================

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const;
const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];
const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11];
/** 各幹音のメジャーキーの五度圏上の位置（C=0、♯が増えると +、♭が増えると -） */
const LETTER_FIFTHS = [0, 2, 4, -1, 1, 3, 5];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const SHARP_ORDER = ['F', 'C', 'G', 'D', 'A', 'E', 'B'];
const FLAT_ORDER = ['B', 'E', 'A', 'D', 'G', 'C', 'F'];

/** 綴り付きの音（幹音と変化記号の数。acc: -1=♭, 1=♯, ±2=ダブル） */
export interface Note {
  letter: number;
  acc: number;
}

const mod = (n: number, m: number) => ((n % m) + m) % m;

export function pcOf(n: Note): number {
  return mod(NATURAL_PC[n.letter] + n.acc, 12);
}

export function accidentalSymbol(acc: number): string {
  if (acc > 0) return '♯'.repeat(acc);
  if (acc < 0) return '♭'.repeat(-acc);
  return '';
}

export function noteName(n: Note): string {
  return LETTERS[n.letter] + accidentalSymbol(n.acc);
}

/** 主音から、メジャースケールの度数 deg（0=1度 … 6=7度）を alter 半音ずらした音を綴る */
export function spell(root: Note, deg: number, alter = 0): Note {
  const letter = (root.letter + deg) % 7;
  const target = pcOf(root) + MAJOR_STEPS[deg] + alter;
  // 幹音からの差を -6〜+5 に正規化して変化記号の数にする
  const acc = mod(target - NATURAL_PC[letter] + 6, 12) - 6;
  return { letter, acc };
}

/** 同じ高さで、隣の幹音を使った綴り（異名同音）。変化記号が±1以内で収まるものを返す */
export function enharmonic(n: Note): Note | null {
  const pc = pcOf(n);
  for (const step of [1, -1]) {
    const letter = mod(n.letter + step, 7);
    const acc = mod(pc - NATURAL_PC[letter] + 6, 12) - 6;
    if (Math.abs(acc) <= 1 && !(letter === n.letter && acc === n.acc)) return { letter, acc };
  }
  return null;
}

// ---------------------------------------------------------------------------
// スケールの定義
// ---------------------------------------------------------------------------

export type ScaleId =
  | 'major'
  | 'minor'
  | 'harmonicMinor'
  | 'melodicMinor'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'mixolydian'
  | 'locrian'
  | 'majorPentatonic'
  | 'minorPentatonic'
  | 'blues';

/** major … 長調として扱う、minor … 短調として扱う、mode … 教会旋法（親のメジャーキーを示す） */
export type ScaleFamily = 'major' | 'minor' | 'mode';

export interface ScaleDef {
  id: ScaleId;
  name: string;
  /** 見出しなどで使う短い名前（例: 「ドリアン」） */
  short: string;
  family: ScaleFamily;
  /** メジャースケールを基準にした各音（deg: 0=1度 … 6=7度、alter: 半音の上げ下げ） */
  degrees: { deg: number; alter: number }[];
  /** 調号の基準にするメジャーキーの主音（このスケールの主音からの度数） */
  parent: { deg: number; alter: number };
  /** スケールの性格・使いどころ（ページとツールの両方に出す） */
  character: string;
}

const d = (deg: number, alter = 0) => ({ deg, alter });
const ALL7 = [d(0), d(1), d(2), d(3), d(4), d(5), d(6)];
const withAlter = (alters: Record<number, number>) => ALL7.map((x) => d(x.deg, alters[x.deg] ?? 0));

export const SCALES: ScaleDef[] = [
  {
    id: 'major',
    name: 'メジャー（アイオニアン）',
    short: 'メジャー',
    family: 'major',
    degrees: ALL7,
    parent: d(0),
    character:
      '明るく安定した響きの、いちばん基本になるスケール（長音階）。ポップスやロックの多くの曲がこのスケールのダイアトニックコードを中心に作られています。',
  },
  {
    id: 'minor',
    name: 'ナチュラルマイナー（エオリアン）',
    short: 'ナチュラルマイナー',
    family: 'minor',
    degrees: withAlter({ 2: -1, 5: -1, 6: -1 }),
    parent: d(2, -1),
    character:
      '暗さや切なさのある響きの基本的な短音階。同じ調号のメジャーキー（平行調）の6番目の音から始めた並びと同じ構成音です。',
  },
  {
    id: 'harmonicMinor',
    name: 'ハーモニックマイナー',
    short: 'ハーモニックマイナー',
    family: 'minor',
    degrees: withAlter({ 2: -1, 5: -1 }),
    parent: d(2, -1),
    character:
      'ナチュラルマイナーの7度を半音上げたスケール。Vがメジャー（V7）になり主和音への解決が強くなります。♭6と7の間の広い音程（増2度）が独特で、クラシックやメタル、エキゾチックな雰囲気の曲で使われます。',
  },
  {
    id: 'melodicMinor',
    name: 'メロディックマイナー',
    short: 'メロディックマイナー',
    family: 'minor',
    degrees: withAlter({ 2: -1 }),
    parent: d(2, -1),
    character:
      'ナチュラルマイナーの6度と7度を半音上げたスケール。クラシックでは上行のときだけこの形にし、下行はナチュラルマイナーに戻すのが一般的です。ジャズでは上行・下行とも同じ形で使います。',
  },
  {
    id: 'dorian',
    name: 'ドリアン',
    short: 'ドリアン',
    family: 'mode',
    degrees: withAlter({ 2: -1, 6: -1 }),
    parent: d(6, -1),
    character:
      'ナチュラルマイナーの6度を半音上げた形のマイナー系スケール。暗くなりすぎない、少しおしゃれなマイナーの響きで、ファンクやジャズ、ロックでよく使われます。Im–IV（例: Dm–G）の行き来が特徴的です。',
  },
  {
    id: 'phrygian',
    name: 'フリジアン',
    short: 'フリジアン',
    family: 'mode',
    degrees: withAlter({ 1: -1, 2: -1, 5: -1, 6: -1 }),
    parent: d(5, -1),
    character:
      '主音のすぐ上の♭2が特徴のマイナー系スケール。緊張感のある暗い響きで、メタルのリフやスパニッシュ風のフレーズ（♭II→Iの動き）で使われます。',
  },
  {
    id: 'lydian',
    name: 'リディアン',
    short: 'リディアン',
    family: 'mode',
    degrees: withAlter({ 3: 1 }),
    parent: d(4),
    character:
      'メジャースケールの4度を半音上げた（♯4）スケール。明るさに浮遊感が加わり、映画音楽やゲーム音楽、ファンタジー風の曲で使われます。I–II（例: C–D）の行き来が特徴的です。',
  },
  {
    id: 'mixolydian',
    name: 'ミクソリディアン',
    short: 'ミクソリディアン',
    family: 'mode',
    degrees: withAlter({ 6: -1 }),
    parent: d(3),
    character:
      'メジャースケールの7度を半音下げた（♭7）スケール。明るいけれど少しラフで、ロックやファンク、ブルース寄りの曲で使われます。I–♭VII（例: C–B♭）の進行が代表的です。',
  },
  {
    id: 'locrian',
    name: 'ロクリアン',
    short: 'ロクリアン',
    family: 'mode',
    degrees: withAlter({ 1: -1, 2: -1, 4: -1, 5: -1, 6: -1 }),
    parent: d(1, -1),
    character:
      '♭2と♭5を含み、主和音がディミニッシュになる不安定なスケール。曲全体の調として使われることはまれで、ジャズでm7(♭5)のコード上で弾くスケールとして使われることが多いです。',
  },
  {
    id: 'majorPentatonic',
    name: 'メジャーペンタトニック',
    short: 'メジャーペンタトニック',
    family: 'major',
    degrees: [d(0), d(1), d(2), d(4), d(5)],
    parent: d(0),
    character:
      'メジャースケールから4度と7度を抜いた5音のスケール。コードとぶつかりにくく、メロディやアドリブで使いやすい音の集まりです。日本の「ヨナ抜き長音階」と同じ構成音です。',
  },
  {
    id: 'minorPentatonic',
    name: 'マイナーペンタトニック',
    short: 'マイナーペンタトニック',
    family: 'minor',
    degrees: [d(0), d(2, -1), d(3), d(4), d(6, -1)],
    parent: d(2, -1),
    character:
      'ナチュラルマイナーから2度と6度を抜いた5音のスケール。ロックやブルースのギターソロの定番で、平行調のメジャーペンタトニックと同じ構成音です。',
  },
  {
    id: 'blues',
    name: 'ブルース（マイナーペンタ＋♭5）',
    short: 'ブルース',
    family: 'minor',
    degrees: [d(0), d(2, -1), d(3), d(4, -1), d(4), d(6, -1)],
    parent: d(2, -1),
    character:
      'マイナーペンタトニックに♭5（ブルーノート）を加えた6音のスケール。♭5は経過音として4度や5度へつなぐように使うと、ブルースらしい粘りが出ます。',
  },
];

export function getScale(id: ScaleId): ScaleDef {
  const s = SCALES.find((x) => x.id === id);
  if (!s) throw new Error(`unknown scale: ${id}`);
  return s;
}

// ---------------------------------------------------------------------------
// 主音の綴りと調号
// ---------------------------------------------------------------------------

/** メジャーキーの調号（♯の数なら +、♭の数なら -）。±7 を超えると理論上の調（ダブルシャープ等が必要） */
export function majorKeyFifths(tonic: Note): number {
  return LETTER_FIFTHS[tonic.letter] + 7 * tonic.acc;
}

/** マイナーキーの調号（平行調のメジャーキーと同じ） */
export function minorKeyFifths(tonic: Note): number {
  return majorKeyFifths(spell(tonic, 2, -1));
}

/** このスケールの調号の基準になるメジャーキーの主音 */
export function parentMajor(root: Note, scale: ScaleDef): Note {
  return spell(root, scale.parent.deg, scale.parent.alter);
}

export function scaleFifths(root: Note, scale: ScaleDef): number {
  return majorKeyFifths(parentMajor(root, scale));
}

/** 調号の表示（例: 「♯×3（F♯・C♯・G♯）」「なし」） */
export function keySignatureLabel(fifths: number): string {
  if (fifths === 0) return 'なし（♯・♭なし）';
  const order = fifths > 0 ? SHARP_ORDER : FLAT_ORDER;
  const sym = fifths > 0 ? '♯' : '♭';
  const n = Math.abs(fifths);
  return `${sym}×${n}（${order.slice(0, n).map((l) => l + sym).join('・')}）`;
}

/** 12の高さそれぞれの、♯での綴りと♭での綴り（白鍵は同じ） */
export function rootSpellings(pc: number): { sharp: Note; flat: Note } {
  const natural = NATURAL_PC.indexOf(pc);
  if (natural >= 0) return { sharp: { letter: natural, acc: 0 }, flat: { letter: natural, acc: 0 } };
  return {
    sharp: { letter: NATURAL_PC.indexOf(pc - 1), acc: 1 },
    flat: { letter: NATURAL_PC.indexOf(pc + 1), acc: -1 },
  };
}

export function isBlackKey(pc: number): boolean {
  return !NATURAL_PC.includes(mod(pc, 12));
}

/** 主音のセレクトに出すラベル（例: 「C♯ / D♭」） */
export function rootLabel(pc: number): string {
  const { sharp, flat } = rootSpellings(pc);
  return isBlackKey(pc) ? `${noteName(sharp)} / ${noteName(flat)}` : noteName(sharp);
}

export type SpellingPref = 'auto' | 'sharp' | 'flat';

export interface ResolvedRoot {
  root: Note;
  /** 指定された綴りが理論上の調（ダブルシャープ／ダブルフラットだらけ）になるため、異名同音に置き換えたとき、その元の綴り */
  replaced?: Note;
}

/**
 * 主音の綴りを決める。
 * auto: 調号の少ないほう（同数の F♯/G♭ メジャー、D♯/E♭ マイナーなどは DTM でよく使われる綴り）。
 * sharp / flat: 指定どおり。ただし調号が7個を超える理論上の調になる場合は異名同音にする。
 */
export function resolveRoot(pc: number, scaleId: ScaleId, pref: SpellingPref): ResolvedRoot {
  const scale = getScale(scaleId);
  const { sharp, flat } = rootSpellings(mod(pc, 12));
  if (!isBlackKey(pc)) return { root: sharp };
  const size = (n: Note) => Math.abs(scaleFifths(n, scale));
  if (pref === 'auto') {
    const s = size(sharp);
    const f = size(flat);
    if (s !== f) return { root: s < f ? sharp : flat };
    // 同数（6個ずつ）のとき: F♯ は ♯、それ以外（D♭・E♭・A♭・B♭）は ♭ で書くことが多い
    return { root: mod(pc, 12) === 6 ? sharp : flat };
  }
  const wanted = pref === 'sharp' ? sharp : flat;
  const other = pref === 'sharp' ? flat : sharp;
  if (size(wanted) > 7) return { root: other, replaced: wanted };
  return { root: wanted };
}

// ---------------------------------------------------------------------------
// スケールの構成音
// ---------------------------------------------------------------------------

export interface ScaleNote {
  note: Note;
  name: string;
  /** 度数（例: 「1」「♭3」「♯4」） */
  interval: string;
  /** 主音からの半音数（0〜11） */
  semitones: number;
}

export function intervalLabel(deg: number, alter: number): string {
  return accidentalSymbol(alter) + String(deg + 1);
}

export function scaleNotes(root: Note, scale: ScaleDef): ScaleNote[] {
  const seven = scale.degrees.length === 7;
  return scale.degrees.map(({ deg, alter }) => {
    let note = spell(root, deg, alter);
    // 7音スケールは幹音を1つずつ使う原則を守る。5・6音のスケール（ブルースの♭5など）で
    // ダブルフラット等になる場合だけ、読みやすい異名同音にする（例: E♭ブルースの♭5 は B♭♭ ではなく A）
    if (!seven && Math.abs(note.acc) >= 2) note = enharmonic(note) ?? note;
    return {
      note,
      name: noteName(note),
      interval: intervalLabel(deg, alter),
      semitones: MAJOR_STEPS[deg] + alter,
    };
  });
}

// ---------------------------------------------------------------------------
// ダイアトニックコード（7音スケールのみ）
// ---------------------------------------------------------------------------

const TRIAD_SUFFIX: Record<string, string> = {
  '4,7': '',
  '3,7': 'm',
  '3,6': 'dim',
  '4,8': 'aug',
};

const SEVENTH_SUFFIX: Record<string, string> = {
  '4,7,11': 'M7',
  '4,7,10': '7',
  '3,7,10': 'm7',
  '3,6,10': 'm7(♭5)',
  '3,6,9': 'dim7',
  '3,7,11': 'mM7',
  '4,8,11': 'M7(♯5)',
};

export interface DiatonicChord {
  /** 度数表記（例: 「IVM7」「♭VI」「VIIm7(♭5)」） */
  degree: string;
  /** コード名（例: 「B♭M7」） */
  name: string;
  /** 構成音（主音側から） */
  notes: Note[];
  /** 根音からの半音数 */
  intervals: number[];
}

export function chordSuffix(intervals: number[]): string {
  const key = intervals.slice(1).join(',');
  const table = intervals.length === 3 ? TRIAD_SUFFIX : SEVENTH_SUFFIX;
  const suffix = table[key];
  if (suffix === undefined) throw new Error(`unknown chord: ${key}`);
  return suffix;
}

/** 7音スケールのダイアトニックコード。size=3 で三和音、4 で四和音（7thコード） */
export function diatonicChords(root: Note, scale: ScaleDef, size: 3 | 4): DiatonicChord[] {
  if (scale.degrees.length !== 7) return [];
  const notes = scaleNotes(root, scale);
  return notes.map((n, i) => {
    const members = Array.from({ length: size }, (_, k) => notes[(i + 2 * k) % 7].note);
    const rootPc = pcOf(members[0]);
    const intervals = members.map((m) => mod(pcOf(m) - rootPc, 12));
    const suffix = chordSuffix(intervals);
    const { deg, alter } = scale.degrees[i];
    return {
      degree: accidentalSymbol(alter) + ROMAN[deg] + suffix,
      name: noteName(members[0]) + suffix,
      notes: members,
      intervals,
    };
  });
}

// ---------------------------------------------------------------------------
// 関連するキー（平行調・同主調・親のメジャーキー）
// ---------------------------------------------------------------------------

export interface KeyRef {
  /** 例: 「Cメジャー」「A♭マイナー」 */
  name: string;
  /** 同じ高さの別の綴り（例: 「D♯マイナー」）。調号が7個以内で書けるものだけ */
  alt?: string;
  /** 綴りどおりだと理論上の調になるため、異名同音に置き換えたときの元の名前 */
  theoretical?: string;
}

function keyRef(tonic: Note, mode: 'major' | 'minor'): KeyRef {
  const label = mode === 'major' ? 'メジャー' : 'マイナー';
  const fifths = (n: Note) => (mode === 'major' ? majorKeyFifths(n) : minorKeyFifths(n));
  const other = enharmonic(tonic);
  const name = (n: Note) => noteName(n) + label;
  if (Math.abs(fifths(tonic)) > 7 && other) return { name: name(other), theoretical: name(tonic) };
  if (other && Math.abs(tonic.acc) >= 1 && Math.abs(fifths(other)) <= 7) return { name: name(tonic), alt: name(other) };
  return { name: name(tonic) };
}

export interface RelatedKeys {
  /** 平行調（同じ調号で、主音が違うキー） */
  relative?: KeyRef;
  /** 同主調（主音が同じで、長調と短調が入れ替わったキー） */
  parallel?: KeyRef;
  /** 教会旋法のとき、同じ構成音のメジャーキー */
  parentMajor?: KeyRef;
}

export function relatedKeys(root: Note, scale: ScaleDef): RelatedKeys {
  if (scale.family === 'major') {
    return { relative: keyRef(spell(root, 5), 'minor'), parallel: keyRef(root, 'minor') };
  }
  if (scale.family === 'minor') {
    return { relative: keyRef(spell(root, 2, -1), 'major'), parallel: keyRef(root, 'major') };
  }
  return { parentMajor: keyRef(parentMajor(root, scale), 'major') };
}

// ---------------------------------------------------------------------------
// まとめ（画面とページの表で使う）
// ---------------------------------------------------------------------------

export interface ScaleChart {
  scale: ScaleDef;
  root: Note;
  rootName: string;
  replaced?: Note;
  notes: ScaleNote[];
  fifths: number;
  keySignature: string;
  triads: DiatonicChord[];
  sevenths: DiatonicChord[];
  related: RelatedKeys;
  /** ダブルシャープ・ダブルフラットを含むか（注意書きを出す） */
  hasDoubleAccidental: boolean;
}

export function buildChart(pc: number, scaleId: ScaleId, pref: SpellingPref = 'auto'): ScaleChart {
  const scale = getScale(scaleId);
  const { root, replaced } = resolveRoot(pc, scaleId, pref);
  const notes = scaleNotes(root, scale);
  const fifths = scaleFifths(root, scale);
  return {
    scale,
    root,
    rootName: noteName(root),
    replaced,
    notes,
    fifths,
    keySignature: keySignatureLabel(fifths),
    triads: diatonicChords(root, scale, 3),
    sevenths: diatonicChords(root, scale, 4),
    related: relatedKeys(root, scale),
    hasDoubleAccidental: notes.some((n) => Math.abs(n.note.acc) >= 2),
  };
}
