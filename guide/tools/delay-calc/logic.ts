// ============================================================================
// guide/tools/delay-calc/logic.ts
// ディレイタイム計算の純粋な処理（DOM を使わない）。app.ts と page.ts（ビルド時の早見表）から使う。
//   4分音符の長さ(ms) = 60000 / BPM
//   付点 = ×1.5、3連符 = ×2/3
//   Hz = 1000 / ms（その長さを1周期とする周波数。LFO の同期などに使う）
// ============================================================================

export const BPM_MIN = 20;
export const BPM_MAX = 400;

/** 音符の種類（長さは4分音符いくつ分か） */
export interface NoteValue {
  id: string;
  label: string;
  /** 分数表記（例: '1/8'） */
  fraction: string;
  /** 4分音符を1としたときの長さ */
  quarters: number;
}

export const NOTE_VALUES: NoteValue[] = [
  { id: '1', label: '全音符', fraction: '1/1', quarters: 4 },
  { id: '2', label: '2分音符', fraction: '1/2', quarters: 2 },
  { id: '4', label: '4分音符', fraction: '1/4', quarters: 1 },
  { id: '8', label: '8分音符', fraction: '1/8', quarters: 0.5 },
  { id: '16', label: '16分音符', fraction: '1/16', quarters: 0.25 },
  { id: '32', label: '32分音符', fraction: '1/32', quarters: 0.125 },
  { id: '64', label: '64分音符', fraction: '1/64', quarters: 0.0625 },
];

export type Variant = 'normal' | 'dotted' | 'triplet';

export const VARIANTS: { id: Variant; label: string; factor: number }[] = [
  { id: 'normal', label: '通常', factor: 1 },
  { id: 'dotted', label: '付点', factor: 1.5 },
  { id: 'triplet', label: '3連符', factor: 2 / 3 },
];

export function variantFactor(v: Variant): number {
  return v === 'dotted' ? 1.5 : v === 'triplet' ? 2 / 3 : 1;
}

/** 拍子（分子/分母）。小節の長さの計算に使う */
export interface Meter {
  id: string;
  beats: number;
  unit: number;
}

export const METERS: Meter[] = [
  { id: '4/4', beats: 4, unit: 4 },
  { id: '3/4', beats: 3, unit: 4 },
  { id: '6/8', beats: 6, unit: 8 },
];

export function findMeter(id: string): Meter {
  return METERS.find((m) => m.id === id) ?? METERS[0];
}

export function findNote(id: string): NoteValue {
  return NOTE_VALUES.find((n) => n.id === id) ?? NOTE_VALUES[2];
}

/** 4分音符1つの長さ(ms) */
export function quarterMs(bpm: number): number {
  return 60000 / bpm;
}

/** 音符の長さ(ms) */
export function noteMs(bpm: number, note: NoteValue, variant: Variant = 'normal'): number {
  return quarterMs(bpm) * note.quarters * variantFactor(variant);
}

/** その長さ(ms)を1周期とする周波数(Hz) */
export function msToHz(ms: number): number {
  return 1000 / ms;
}

/** 長さ(ms)をサンプル数に（整数に四捨五入） */
export function msToSamples(ms: number, sampleRate: number): number {
  return Math.round((ms * sampleRate) / 1000);
}

/** 1小節に4分音符がいくつ入るか（6/8 なら 3） */
export function quartersPerBar(meter: Meter): number {
  return (meter.beats * 4) / meter.unit;
}

/** 1小節の長さ(ms) */
export function barMs(bpm: number, meter: Meter): number {
  return quarterMs(bpm) * quartersPerBar(meter);
}

/** 音符の長さ(ms)から BPM を逆算する（例: 付点8分が 375ms → 120） */
export function bpmFromMs(ms: number, note: NoteValue, variant: Variant = 'normal'): number {
  return (60000 * note.quarters * variantFactor(variant)) / ms;
}

/** 小数点以下 digits 桁に四捨五入（浮動小数点の誤差で 0.5 が切り捨てられないよう補正） */
export function roundTo(value: number, digits: number): number {
  const f = 10 ** digits;
  return Math.round((value + Number.EPSILON * Math.abs(value)) * f) / f;
}

export function formatMs(ms: number): string {
  return roundTo(ms, 1).toFixed(1);
}

/** Hz の表示。1Hz 未満は小さい値なので3桁、それ以外は2桁 */
export function formatHz(hz: number): string {
  return hz < 1 ? roundTo(hz, 3).toFixed(3) : roundTo(hz, 2).toFixed(2);
}

/** BPM の表示（小数は最大2桁、末尾の0は省く） */
export function formatBpm(bpm: number): string {
  return String(roundTo(bpm, 2));
}

/** 全角数字・全角ピリオドを半角にして、正の小数として読む。読めなければ null */
function parseDecimal(text: string): number | null {
  const s = text.trim().replace(/[０-９．]/g, (c) => (c === '．' ? '.' : String.fromCharCode(c.charCodeAt(0) - 0xfee0)));
  if (!/^(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** 入力欄の文字列を BPM に。範囲外・数値でなければ null */
export function parseBpm(text: string): number | null {
  const n = parseDecimal(text);
  return n !== null && n >= BPM_MIN && n <= BPM_MAX ? n : null;
}

/** 正の数（ms など）の入力を数値に。正の数でなければ null */
export function parsePositive(text: string): number | null {
  const n = parseDecimal(text);
  return n !== null && n > 0 ? n : null;
}

// ---------------------------------------------------------------------------
// タップテンポ
// ---------------------------------------------------------------------------

/** これより間が空いたら、新しいタップの数え直しにする(ms) */
export const TAP_RESET_MS = 2000;
/** 平均に使う直近のタップ数 */
export const TAP_MAX = 8;

/** タップの時刻(ms)の列に新しいタップを足す。間が空いていたら数え直し、直近 TAP_MAX 回だけ残す */
export function addTap(taps: number[], now: number, resetAfterMs = TAP_RESET_MS, max = TAP_MAX): number[] {
  const last = taps[taps.length - 1];
  const base = last === undefined || now - last > resetAfterMs || now <= last ? [] : taps;
  return [...base, now].slice(-max);
}

/** タップの時刻の列から BPM（間隔の平均から計算）。2回未満なら null */
export function bpmFromTaps(taps: number[]): number | null {
  if (taps.length < 2) return null;
  const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
  return avg > 0 ? 60000 / avg : null;
}

// ---------------------------------------------------------------------------
// 一覧表・リバーブの目安
// ---------------------------------------------------------------------------

export interface NoteRow {
  note: NoteValue;
  cells: { variant: Variant; ms: number; hz: number }[];
}

export function noteTable(bpm: number): NoteRow[] {
  return NOTE_VALUES.map((note) => ({
    note,
    cells: VARIANTS.map(({ id }) => {
      const ms = noteMs(bpm, note, id);
      return { variant: id, ms, hz: msToHz(ms) };
    }),
  }));
}

export interface ReverbTail {
  label: string;
  /** 区間全体の長さ(ms) */
  totalMs: number;
  /** プリディレイを引いた残り（ディケイの目安, ms）。0未満にはしない */
  decayMs: number;
}

/** プリディレイの候補（64分音符・32分音符） */
export function preDelayOptions(bpm: number): { note: NoteValue; ms: number }[] {
  return [findNote('64'), findNote('32')].map((note) => ({ note, ms: noteMs(bpm, note) }));
}

/** 残響を 1/2小節・1小節・2小節 に収める場合のディケイの目安 */
export function reverbTails(bpm: number, meter: Meter, preDelayMs: number): ReverbTail[] {
  const bar = barMs(bpm, meter);
  return [
    { label: '1/2小節', totalMs: bar / 2 },
    { label: '1小節', totalMs: bar },
    { label: '2小節', totalMs: bar * 2 },
  ].map((t) => ({ ...t, decayMs: Math.max(0, t.totalMs - preDelayMs) }));
}
