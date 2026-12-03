// ============================================================================
// guide/tools/transpose/logic.ts
// 移調ツールの純粋な処理（DOM を使わない）。
//   - コード譜の各行を「コードの行」か「歌詞などの行」かに分け、コードの行のコードだけを移調する
//   - 移調先のキーから ♯／♭ どちらで綴るかを決める
//   - 移調先のキーに対して、開放弦のコードで弾けるカポの位置を挙げる
// ============================================================================

/** ピッチクラス（0=C … 11=B） */
export type PitchClass = number;

export type Spelling = 'auto' | 'sharp' | 'flat';
/** 'input' = 入力に合わせる、'unicode' = ♯♭、'ascii' = #b */
export type SymbolStyle = 'input' | 'unicode' | 'ascii';

export interface Key {
  /** 主音のピッチクラス */
  tonic: PitchClass;
  minor: boolean;
}

export const mod12 = (n: number): number => ((n % 12) + 12) % 12;

const LETTER_PC: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const FLAT_NAMES = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];

/** ♭系の長調（F, B♭, E♭, A♭, D♭）。G♭／F♯（6）はどちらもあるので別扱い */
const FLAT_MAJOR_KEYS = new Set([5, 10, 3, 8, 1]);

export function accidentalValue(acc: string): number {
  if (acc === '#' || acc === '♯') return 1;
  if (acc === 'b' || acc === '♭') return -1;
  return 0;
}

/** ピッチクラスを音名にする。flat=true なら ♭ で、ascii=true なら # / b で綴る */
export function noteName(pc: PitchClass, flat: boolean, ascii = false): string {
  const name = (flat ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)];
  return ascii ? toAscii(name) : name;
}

export function toAscii(s: string): string {
  return s.replace(/♯/g, '#').replace(/♭/g, 'b');
}

/** コードの付加部分（7(♭9) など）の # / b を ♯ / ♭ にする。b は数字の前のものだけ（sus などの文字は触らない） */
export function toUnicode(s: string): string {
  return s.replace(/#/g, '♯').replace(/b(?=\d)/g, '♭');
}

/** 長調の主音（平行調なら平行長調の主音）が ♭ 系か。6（F♯／G♭）は flatsFor6 で決める */
export function isFlatMajorKey(majorTonic: PitchClass, flatsFor6 = false): boolean {
  const pc = mod12(majorTonic);
  if (pc === 6) return flatsFor6;
  return FLAT_MAJOR_KEYS.has(pc);
}

/** 平行長調の主音（Am → C） */
export function relativeMajor(key: Key): PitchClass {
  return key.minor ? mod12(key.tonic + 3) : mod12(key.tonic);
}

/** キー名（例: E♭、Cm、F♯m）。綴りは平行長調が ♭ 系かどうかで決める */
export function keyName(key: Key, flatsFor6 = false): string {
  const flat = isFlatMajorKey(relativeMajor(key), flatsFor6);
  return noteName(key.tonic, flat) + (key.minor ? 'm' : '');
}

/** 「+3（半音3つ上）」のような移調幅の表示 */
export function shiftLabel(shift: number): string {
  if (shift === 0) return '±0（移調なし）';
  if (shift > 0) return `+${shift}（半音${shift}つ上）`;
  return `−${-shift}（半音${-shift}つ下）`;
}

/** 移調幅を −5〜+6 にそろえる（キーを選んで移調するとき、近い方向へ動かす） */
export function normalizeShift(shift: number): number {
  const s = mod12(shift);
  return s > 6 ? s - 12 : s;
}

// ---------------------------------------------------------------------------
// コード名の解析
// ---------------------------------------------------------------------------

export interface ParsedChord {
  root: PitchClass;
  /** 入力されたルートの変化記号（'', '#', '♯', 'b', '♭'） */
  rootAcc: string;
  /** ルート以外の部分（m7(♭5) など。分数の / 以降は含まない） */
  quality: string;
  bass?: { pc: PitchClass; acc: string; prefix: string; suffix: string };
}

const ACC = '[#♯b♭]';
const PAREN_ITEM = `(?:[#♯b♭+\\-]?\\d+|add\\d+|omit\\d+|sus\\d*|[,，]\\s?)`;
const QUAL_TOKEN = [
  'maj',
  'min',
  'dim',
  'aug',
  'sus',
  'add',
  'omit',
  'alt',
  'M',
  'm',
  'Δ',
  'ø',
  '°',
  '\\+(?!\\d)',
  `[#♯b♭+\\-](?=\\d)`,
  '\\d+',
  '/\\d+(?![\\d])',
  `\\(${PAREN_ITEM}+\\)`,
].join('|');
// 1つのコード（sticky で使う）。分数コードは「/E」「onE」「(onE)」
const CHORD_SRC = `([A-G])(${ACC}?)((?:${QUAL_TOKEN})*)(?:(/|on|\\(on)([A-G])(${ACC}?)(\\)?))?`;
const CHORD_RE = new RegExp(CHORD_SRC, 'y');
const CONNECTOR_RE = /[-/>~〜]+/y;

function parseChordAt(s: string, pos: number): { chord: ParsedChord; end: number } | null {
  CHORD_RE.lastIndex = pos;
  const m = CHORD_RE.exec(s);
  if (!m) return null;
  let end = CHORD_RE.lastIndex;
  const chord: ParsedChord = {
    root: mod12(LETTER_PC[m[1]] + accidentalValue(m[2])),
    rootAcc: m[2],
    quality: m[3],
  };
  if (m[4]) {
    if (m[4] === '(on' && m[7] !== ')') {
      // 「(on」で始まったのに閉じかっこが無いものは分数コードとみなさない
      end = m.index + m[1].length + m[2].length + m[3].length;
    } else {
      // 「/」の後のかっこはベース音の一部ではない（例: C/E) は C/E と ) ）
      const suffix = m[4] === '(on' ? m[7] : '';
      if (m[4] !== '(on' && m[7]) end -= 1;
      chord.bass = { pc: mod12(LETTER_PC[m[5]] + accidentalValue(m[6])), acc: m[6], prefix: m[4], suffix };
    }
  }
  return { chord, end };
}

/** 文字列全体が1つのコードならその解析結果を返す（例: "Am7(♭5)", "C/E", "ConE"） */
export function parseChord(s: string): ParsedChord | null {
  const r = parseChordAt(s, 0);
  return r && r.end === s.length ? r.chord : null;
}

/** コードとつなぎの記号（"C-G" の "-" など）の並び */
export type SeqItem = { chord: ParsedChord; text: string } | { connector: string };

/** "C-G-Am" や "F/G" のような1かたまりを、コードとつなぎ記号に分ける。コード以外が混ざれば null */
export function parseChordSequence(s: string): SeqItem[] | null {
  const items: SeqItem[] = [];
  let pos = 0;
  let expectChord = true;
  while (pos < s.length) {
    if (expectChord) {
      const r = parseChordAt(s, pos);
      if (!r) {
        if (items.length === 0) {
          // 先頭のつなぎ記号（"-C" など）は許す
          CONNECTOR_RE.lastIndex = pos;
          const c = CONNECTOR_RE.exec(s);
          if (c) {
            items.push({ connector: c[0] });
            pos = CONNECTOR_RE.lastIndex;
            continue;
          }
        }
        return null;
      }
      items.push({ chord: r.chord, text: s.slice(pos, r.end) });
      pos = r.end;
      expectChord = false;
    } else {
      CONNECTOR_RE.lastIndex = pos;
      const c = CONNECTOR_RE.exec(s);
      if (!c) return null;
      items.push({ connector: c[0] });
      pos = CONNECTOR_RE.lastIndex;
      expectChord = true;
    }
  }
  return items.some((i) => 'chord' in i) ? items : null;
}

// ---------------------------------------------------------------------------
// 行の判定
// ---------------------------------------------------------------------------

type Token =
  | { kind: 'sep'; text: string }
  | { kind: 'neutral'; text: string }
  | { kind: 'word'; text: string }
  | { kind: 'chord'; text: string; open: string; close: string; trail: string; items: SeqItem[] };

// 空白と小節線・矢印で区切る（区切りも配列に残す）
const SPLIT_RE = /(\s+|[|｜→⇒¦])/;
// コードでも歌詞でもないもの（N.C.、%、x2、小節番号、つなぎ記号だけ、など）
const NEUTRAL_RE = /^(?:N\.?C\.?|%|[(（]?[x×]\d+[)）]?|\d+\.?|[:：]+|[-/>~〜.・…()（）]+)$/i;
// セクション名（[Verse]、【サビ】、Intro: など）
const LABEL_RE = /^(?:\[[^\]]*\]|【[^】]*】|[^\s]+[:：])$/;
// 英語の歌詞にも出てくる、コードと区別がつかない語
const AMBIGUOUS_WORDS = new Set(['A', 'Am']);

function classifyPiece(piece: string): Token {
  // (Am) や [C] のように囲まれたコード、末尾の読点
  const wrap = /^([[(（]?)(.*?)([\])）]?)([,、]?)$/.exec(piece)!;
  let [, open, inner, close, trail] = wrap;
  const pairs: Record<string, string> = { '[': ']', '(': ')', '（': '）' };
  if ((open || close) && pairs[open] !== close) {
    // 片側だけのかっこ（C7(9) の閉じかっこなど）はコードの一部として扱い直す
    inner = open + inner + close;
    open = '';
    close = '';
  }
  const items = inner ? parseChordSequence(inner) : null;
  if (items) return { kind: 'chord', text: piece, open, close, trail, items };
  if (NEUTRAL_RE.test(piece) || LABEL_RE.test(piece)) return { kind: 'neutral', text: piece };
  return { kind: 'word', text: piece };
}

export interface LineAnalysis {
  tokens: Token[];
  isChordLine: boolean;
}

/**
 * 1行を区切って、コードの行かどうかを判定する。
 * コードとして読めるかたまりが、それ以外の語と同じ数以上ならコードの行とみなす。
 * ただし読めたコードが「A」「Am」だけのとき（英語の歌詞 "Am I ..." など）は、コードの方が多いときに限る。
 */
export function analyzeLine(line: string): LineAnalysis {
  const tokens: Token[] = line
    .split(SPLIT_RE)
    .filter((p) => p !== '')
    .map((p) => (/^(\s+|[|｜→⇒¦])$/.test(p) ? { kind: 'sep', text: p } : classifyPiece(p)));
  const chords = tokens.filter((t): t is Extract<Token, { kind: 'chord' }> => t.kind === 'chord');
  const words = tokens.filter((t) => t.kind === 'word').length;
  let isChordLine = false;
  if (chords.length > 0) {
    const allAmbiguous = chords.every(
      (t) => t.items.length === 1 && !t.open && AMBIGUOUS_WORDS.has((t.items[0] as { text: string }).text),
    );
    isChordLine = allAmbiguous ? chords.length > words : chords.length >= words;
  }
  return { tokens, isChordLine };
}

// ---------------------------------------------------------------------------
// キーの推定
// ---------------------------------------------------------------------------

type ChordKind = 'major' | 'minor' | 'dim' | 'other';

function chordKind(c: ParsedChord): ChordKind {
  const q = c.quality;
  if (/^(m7\(?[b♭-]5|ø|dim|°)/.test(q)) return 'dim';
  if (/^(m(?!aj)|min|-)/.test(q)) return 'minor';
  if (/^(aug|\+)/.test(q)) return 'other';
  return 'major';
}

// 候補を調べる順（同点なら調号の少ないキーを優先）
const KEY_ORDER = [0, 7, 5, 2, 10, 9, 3, 4, 8, 11, 1, 6];

/** コードの並びから、もっともらしいキーを推定する（コードが無ければ null） */
export function estimateKey(chords: ParsedChord[]): Key | null {
  if (chords.length === 0) return null;
  const fit = (c: ParsedChord, k: number): number => {
    const deg = mod12(c.root - k);
    const kind = chordKind(c);
    if (kind === 'major' && (deg === 0 || deg === 5 || deg === 7)) return 1;
    if (kind === 'minor' && (deg === 2 || deg === 4 || deg === 9)) return 1;
    if (kind === 'dim' && deg === 11) return 1;
    if ([0, 2, 4, 5, 7, 9, 11].includes(deg)) return 0.4;
    return 0;
  };
  const first = chords[0];
  const last = chords[chords.length - 1];
  let best = { k: 0, score: -Infinity };
  for (const k of KEY_ORDER) {
    let score = chords.reduce((s, c) => s + fit(c, k), 0);
    for (const c of [first, last]) {
      const deg = mod12(c.root - k);
      const kind = chordKind(c);
      if ((deg === 0 && kind === 'major') || (deg === 9 && kind === 'minor')) score += 0.75;
    }
    if (score > best.score) best = { k, score };
  }
  const k = best.k;
  const isTonicMinor = (c: ParsedChord) => mod12(c.root - k) === 9 && chordKind(c) === 'minor';
  const isTonicMajor = (c: ParsedChord) => mod12(c.root - k) === 0 && chordKind(c) === 'major';
  const minor = (isTonicMinor(first) || isTonicMinor(last)) && !isTonicMajor(first) && !isTonicMajor(last);
  return minor ? { tonic: mod12(k + 9), minor: true } : { tonic: k, minor: false };
}

// ---------------------------------------------------------------------------
// 移調
// ---------------------------------------------------------------------------

export interface TransposeOptions {
  /** 半音の数（−11〜+11） */
  shift: number;
  spelling?: Spelling;
  symbols?: SymbolStyle;
  /** 元のキー。省略するとコードから推定する */
  originalKey?: Key | null;
}

export interface Part {
  text: string;
  /** 移調したコードなら true（画面で色を付ける） */
  chord: boolean;
}

export interface TransposeResult {
  text: string;
  parts: Part[];
  /** 移調したコードの数 */
  chordCount: number;
  /** コードから推定した元のキー */
  detectedKey: Key | null;
  /** 移調に使った元のキー（指定があればそれ、無ければ推定） */
  originalKey: Key | null;
  /** 移調後のキー */
  targetKey: Key | null;
  /** ♭ で綴ったか */
  flat: boolean;
  /** 出力した記号の種類 */
  symbols: 'unicode' | 'ascii';
}

/**
 * 1つのコードを移調して文字列にする。
 * ascii=true ならルートとベースを # / b で綴る。quality は付加部分（7(♭9) など）の記号の扱い
 */
export function transposeChord(
  c: ParsedChord,
  shift: number,
  flat: boolean,
  ascii = false,
  quality: 'unicode' | 'ascii' | 'keep' = 'keep',
): string {
  let q = c.quality;
  if (quality === 'ascii') q = toAscii(q);
  else if (quality === 'unicode') q = toUnicode(q);
  let s = noteName(c.root + shift, flat, ascii) + q;
  if (c.bass) s += c.bass.prefix + noteName(c.bass.pc + shift, flat, ascii) + c.bass.suffix;
  return s;
}

const CHORDPRO_RE = /\[([^[\]\s]+)\]/g;

function collectChords(lines: LineAnalysis[], rawLines: string[]): ParsedChord[] {
  const chords: ParsedChord[] = [];
  lines.forEach((l, i) => {
    if (l.isChordLine) {
      for (const t of l.tokens) if (t.kind === 'chord') for (const it of t.items) if ('chord' in it) chords.push(it.chord);
    } else {
      for (const m of rawLines[i].matchAll(CHORDPRO_RE)) {
        const c = parseChord(m[1]);
        if (c) chords.push(c);
      }
    }
  });
  return chords;
}

/** 入力のコードが ♯♭（記号）と #b（半角）のどちらで書かれているか。変化記号が無ければ null */
export function detectSymbolStyle(chords: ParsedChord[]): 'unicode' | 'ascii' | null {
  let unicode = 0;
  let ascii = 0;
  for (const c of chords) {
    for (const acc of [c.rootAcc, c.bass?.acc ?? '']) {
      if (acc === '♯' || acc === '♭') unicode++;
      else if (acc) ascii++;
    }
    unicode += (c.quality.match(/[♯♭]/g) ?? []).length;
    ascii += (c.quality.match(/#|b(?=\d)/g) ?? []).length;
  }
  if (unicode === 0 && ascii === 0) return null;
  return unicode >= ascii ? 'unicode' : 'ascii';
}

/** コード譜からキーを推定する（コードが無ければ null） */
export function detectKeyInText(input: string): Key | null {
  const rawLines = input.split('\n');
  return estimateKey(collectChords(rawLines.map(analyzeLine), rawLines));
}

/**
 * コード譜全体を移調する。コードの行のコードと、歌詞の行の [C] 形式（ChordPro）のコードだけを書き換え、
 * それ以外の文字はそのまま残す。コードの後ろに2つ以上の空白があるときは、
 * コード名の長さが変わった分だけ空白を増減して、下の歌詞との位置をなるべく保つ。
 */
export function transposeText(input: string, opts: TransposeOptions): TransposeResult {
  const shift = Math.trunc(opts.shift) || 0;
  const rawLines = input.split('\n');
  const lines = rawLines.map(analyzeLine);
  const chords = collectChords(lines, rawLines);

  const symbols: 'unicode' | 'ascii' =
    opts.symbols === 'ascii' || opts.symbols === 'unicode' ? opts.symbols : (detectSymbolStyle(chords) ?? 'unicode');
  // F♯／G♭ のどちらで綴るかは、入力が ♭ 寄りかで決める
  const inputFlats =
    chords.some((c) => accidentalValue(c.rootAcc) < 0) && !chords.some((c) => accidentalValue(c.rootAcc) > 0);

  const detectedKey = estimateKey(chords);
  const originalKey = opts.originalKey ?? detectedKey;
  const targetKey = originalKey ? { tonic: mod12(originalKey.tonic + shift), minor: originalKey.minor } : null;
  let flat: boolean;
  if (opts.spelling === 'sharp') flat = false;
  else if (opts.spelling === 'flat') flat = true;
  else flat = targetKey ? isFlatMajorKey(relativeMajor(targetKey), inputFlats) : inputFlats;

  // 記号の種類を指定したときは、付加部分（7(♭9) など）の記号もそろえる
  const qualityMode = opts.symbols === 'ascii' || opts.symbols === 'unicode' ? opts.symbols : 'keep';
  const render = (c: ParsedChord) => transposeChord(c, shift, flat, symbols === 'ascii', qualityMode);

  const parts: Part[] = [];
  const push = (text: string, chord: boolean) => {
    if (!text) return;
    const last = parts[parts.length - 1];
    if (last && last.chord === chord && !chord) last.text += text;
    else parts.push({ text, chord });
  };
  let chordCount = 0;

  lines.forEach((line, li) => {
    if (li > 0) push('\n', false);
    if (!line.isChordLine) {
      // 歌詞の行: [C] 形式のコードだけ移調する
      let pos = 0;
      for (const m of rawLines[li].matchAll(CHORDPRO_RE)) {
        const c = parseChord(m[1]);
        if (!c) continue;
        push(rawLines[li].slice(pos, m.index! + 1), false);
        push(render(c), true);
        chordCount++;
        pos = m.index! + 1 + m[1].length;
      }
      push(rawLines[li].slice(pos), false);
      return;
    }
    let debt = 0; // コード名が伸びた（＋）／縮んだ（−）文字数
    line.tokens.forEach((t, ti) => {
      if (t.kind === 'chord') {
        push(t.open, false);
        let consumed = 0;
        for (const it of t.items) {
          if ('connector' in it) {
            push(it.connector, false);
            continue;
          }
          const out = render(it.chord);
          debt += out.length - it.text.length;
          consumed++;
          push(out, true);
        }
        chordCount += consumed;
        push(t.close + t.trail, false);
        return;
      }
      if (t.kind === 'sep' && /^ +$/.test(t.text) && debt !== 0 && ti < line.tokens.length - 1) {
        let n = t.text.length;
        if (debt > 0) {
          const cut = Math.min(debt, n - 1);
          n -= cut;
          debt -= cut;
        } else if (n >= 2) {
          n += -debt;
          debt = 0;
        }
        push(' '.repeat(n), false);
        return;
      }
      push(t.text, false);
    });
  });

  return {
    text: parts.map((p) => p.text).join(''),
    parts,
    chordCount,
    detectedKey,
    originalKey,
    targetKey,
    flat,
    symbols,
  };
}

// ---------------------------------------------------------------------------
// カポ
// ---------------------------------------------------------------------------

export interface CapoSuggestion {
  capo: number;
  /** 押さえる形のキー（例: カポ3なら C） */
  shapeKey: Key;
  shapeName: string;
}

// 開放弦を使ったコードで弾きやすいキー
const OPEN_MAJOR = [0, 7, 2, 9, 4]; // C, G, D, A, E
const OPEN_MINOR = [9, 4, 2]; // Am, Em, Dm

/** 移調後のキーを、開放弦のコードの形で弾けるカポの位置（1〜7）を返す */
export function capoSuggestions(key: Key, maxCapo = 7): CapoSuggestion[] {
  const open = key.minor ? OPEN_MINOR : OPEN_MAJOR;
  const out: CapoSuggestion[] = [];
  for (let capo = 1; capo <= maxCapo; capo++) {
    const shapeKey = { tonic: mod12(key.tonic - capo), minor: key.minor };
    if (open.includes(shapeKey.tonic)) out.push({ capo, shapeKey, shapeName: keyName(shapeKey) });
  }
  return out;
}

/** カポなしでも開放弦のコードで弾きやすいキーか */
export function isOpenKey(key: Key): boolean {
  return (key.minor ? OPEN_MINOR : OPEN_MAJOR).includes(mod12(key.tonic));
}

/** 画面のサンプル（王道進行 IVM7-V7-IIIm7-VIm をキーCで。オリジナルの例） */
export const SAMPLE_CHART = `[Verse]
FM7   G7    Em7   Am
FM7   G7    C     C/E
[Chorus]
FM7 - G7 - Em7 - Am7 | Dm7 - G7(♭9) - Csus4 - C
Am7(♭5)  |  Fm6  |  G7sus4  |  C
ここは歌詞の行なので、そのまま残ります`;
