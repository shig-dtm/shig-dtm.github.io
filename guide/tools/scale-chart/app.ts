// ============================================================================
// guide/tools/scale-chart/app.ts
// スケール・コード早見表の画面。主音・スケール・黒鍵の表記を選ぶと、構成音・鍵盤図・
// ダイアトニックコード・調号・関連するキーをその場で表示する。音の再生はボタンを押したときだけ
// WebAudio の簡単な発振器で鳴らす（外部への通信はしない）。
// ============================================================================

import {
  SCALES,
  buildChart,
  enharmonic,
  isBlackKey,
  noteName,
  pcOf,
  rootLabel,
  type DiatonicChord,
  type KeyRef,
  type ScaleChart,
  type ScaleId,
  type SpellingPref,
} from './logic';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------------------------------------------------------------------------
// 音の再生（ユーザーがボタンを押したときだけ AudioContext を作る）
// ---------------------------------------------------------------------------

let audioCtx: AudioContext | null = null;

function getAudio(): AudioContext | null {
  try {
    if (!audioCtx) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function tone(ctx: AudioContext, midi: number, start: number, dur: number, level: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(level, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function playSequence(midis: number[]) {
  const ctx = getAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.05;
  midis.forEach((m, i) => tone(ctx, m, t0 + i * 0.28, 0.5, 0.2));
}

function playChord(midis: number[]) {
  const ctx = getAudio();
  if (!ctx) return;
  const t0 = ctx.currentTime + 0.05;
  midis.forEach((m) => tone(ctx, m, t0, 1.4, 0.12));
}

// ---------------------------------------------------------------------------
// 鍵盤図（C から2オクターブ＋最後の C。viewBox で横幅に合わせて縮む）
// ---------------------------------------------------------------------------

const WHITE_PCS = [0, 2, 4, 5, 7, 9, 11];
const W = 40;
const H = 150;
const BW = 24;
const BH = 92;

function keyboardSvg(chart: ScaleChart): string {
  const rootPc = pcOf(chart.root);
  const nameByPc = new Map(chart.notes.map((n) => [pcOf(n.note), n.name]));
  const whites: string[] = [];
  const blacks: string[] = [];
  const whiteCount = 15;
  for (let i = 0; i < whiteCount; i++) {
    const pc = WHITE_PCS[i % 7];
    const x = i * W;
    const name = nameByPc.get(pc);
    const cls = name ? (pc === rootPc ? 'w on root' : 'w on') : 'w';
    whites.push(`<rect class="${cls}" x="${x + 0.5}" y="0.5" width="${W - 1}" height="${H}" rx="4"/>`);
    if (name) whites.push(`<text class="lbl${pc === rootPc ? ' root' : ''}" x="${x + W / 2}" y="${H - 12}">${esc(name)}</text>`);
    // この白鍵の右に黒鍵があるか（E と B の右には無い。最後の C の右にも置かない）
    const bpc = pc + 1;
    if (i < whiteCount - 1 && isBlackKey(bpc)) {
      const bx = x + W - BW / 2;
      const bname = nameByPc.get(bpc);
      const bcls = bname ? (bpc === rootPc ? 'b on root' : 'b on') : 'b';
      blacks.push(`<rect class="${bcls}" x="${bx}" y="0.5" width="${BW}" height="${BH}" rx="3"/>`);
      if (bname) blacks.push(`<text class="lbl b-lbl${bpc === rootPc ? ' root' : ''}" x="${bx + BW / 2}" y="${BH - 10}">${esc(bname)}</text>`);
    }
  }
  const label = `鍵盤図: ${chart.notes.map((n) => n.name).join('・')}（主音 ${chart.rootName} を強調）`;
  return `<svg class="sc-kb" viewBox="0 0 ${whiteCount * W + 1} ${H + 1}" role="img" aria-label="${esc(label)}">${whites.join('')}${blacks.join('')}</svg>`;
}

// ---------------------------------------------------------------------------
// 表示
// ---------------------------------------------------------------------------

function keyRefHtml(k: KeyRef): string {
  let s = `<strong>${esc(k.name)}</strong>`;
  if (k.theoretical) s += `<span class="sc-sub">（理論上の${esc(k.theoretical)}の異名同音）</span>`;
  else if (k.alt) s += `<span class="sc-sub">（異名同音: ${esc(k.alt)}）</span>`;
  return s;
}

function chordList(chords: DiatonicChord[], rootMidi: number, semis: number[], caption: string): string {
  const items = chords
    .map((c, i) => {
      const base = rootMidi + semis[i];
      const midis = c.intervals.map((iv) => base + iv);
      const tones = c.notes.map(noteName).join('・');
      return `<li><button type="button" class="sc-chord" data-midis="${midis.join(',')}" aria-label="${esc(
        `${c.degree} ${c.name}（${tones}）を再生`,
      )}"><span class="deg">${esc(c.degree)}</span><span class="name">${esc(c.name)}</span><span class="tones">${esc(
        tones,
      )}</span></button></li>`;
    })
    .join('');
  return `<h3 class="sc-h">${esc(caption)}</h3><ul class="sc-chords">${items}</ul>`;
}

function render(chart: ScaleChart): string {
  const { scale } = chart;
  const title = `${chart.rootName} ${scale.short}`;
  const notices: string[] = [];
  if (chart.replaced) {
    notices.push(
      `${esc(noteName(chart.replaced) + scale.short)}は調号が7個を超える理論上の調になるため、異名同音の<strong>${esc(
        title,
      )}</strong>で表示しています。`,
    );
  }
  if (chart.hasDoubleAccidental) {
    const dbl = chart.notes.filter((n) => Math.abs(n.note.acc) >= 2);
    const list = dbl.map((n) => `${n.name}（鍵盤上は${noteName(enharmonic(n.note) ?? n.note)}と同じ音）`).join('、');
    notices.push(
      `♯♯はダブルシャープ（半音2つ上げる記号）です: ${esc(list)}。7音に同じアルファベットを2回使わないため、この綴りになります。`,
    );
  }

  const rootMidi = 60 + pcOf(chart.root);
  const semis = chart.notes.map((n) => n.semitones);
  const scaleMidis = [...semis.map((s) => rootMidi + s), rootMidi + 12];

  const notes = chart.notes
    .map(
      (n, i) =>
        `<li class="${i === 0 ? 'root' : ''}"><span class="iv">${esc(n.interval)}</span><span class="nm">${esc(n.name)}</span></li>`,
    )
    .join('');

  const rel = chart.related;
  const keyRows: string[] = [`<dt>調号</dt><dd>${esc(chart.keySignature)}`];
  if (scale.id === 'harmonicMinor' || scale.id === 'melodicMinor') {
    keyRows[0] += `<span class="sc-sub">ナチュラルマイナーと同じ調号で、上げた音は臨時記号で書きます</span>`;
  }
  keyRows[0] += '</dd>';
  if (rel.relative) keyRows.push(`<dt>平行調</dt><dd>${keyRefHtml(rel.relative)}</dd>`);
  if (rel.parallel) keyRows.push(`<dt>同主調</dt><dd>${keyRefHtml(rel.parallel)}</dd>`);
  if (rel.parentMajor) {
    keyRows.push(
      `<dt>同じ構成音のメジャーキー</dt><dd>${keyRefHtml(rel.parentMajor)}<span class="sc-sub">調号はこのキーと同じです</span></dd>`,
    );
  }

  const chords =
    chart.triads.length > 0
      ? chordList(chart.triads, rootMidi, semis, 'ダイアトニックコード（三和音）') +
        chordList(chart.sevenths, rootMidi, semis, 'ダイアトニックコード（四和音・7thコード）') +
        '<p class="sc-hint">コードを押すと音が鳴ります。度数は同じ主音のメジャースケールを基準にした表記です。</p>'
      : `<p class="sc-hint">${scale.degrees.length}音のスケールなので、ダイアトニックコードは表示しません。コードは${
          scale.family === 'major' ? '同じ主音のメジャー' : '同じ主音のナチュラルマイナー'
        }のダイアトニックコードを参考にしてください。</p>`;

  return `
<h3 class="sc-title">${esc(title)}<span class="sc-sub">${esc(scale.name)}</span></h3>
${notices.map((n) => `<p class="sc-notice">${n}</p>`).join('')}
<ol class="sc-notes" style="--n:${chart.notes.length}" aria-label="構成音と度数">${notes}</ol>
${keyboardSvg(chart)}
<p class="sc-legend" aria-hidden="true"><span><i class="lr"></i>主音</span><span><i class="ls"></i>スケールの音</span></p>
<p><button type="button" class="sc-play" data-midis="${scaleMidis.join(',')}">▶ スケールを再生</button></p>
<dl class="sc-keys">${keyRows.join('')}</dl>
<p class="sc-char">${esc(scale.character)}</p>
${chords}`;
}

// ---------------------------------------------------------------------------
// 初期化
// ---------------------------------------------------------------------------

interface State {
  pc: number;
  scale: ScaleId;
  pref: SpellingPref;
}

function readState(): State {
  const q = new URLSearchParams(location.search);
  const pc = Number(q.get('root'));
  const scale = q.get('scale') as ScaleId | null;
  const pref = q.get('spell') as SpellingPref | null;
  return {
    pc: Number.isInteger(pc) && pc >= 0 && pc < 12 ? pc : 0,
    scale: scale && SCALES.some((s) => s.id === scale) ? scale : 'major',
    pref: pref === 'sharp' || pref === 'flat' ? pref : 'auto',
  };
}

function init() {
  const root = document.getElementById('tool-root');
  if (!root) return;
  const state = readState();

  const rootOptions = Array.from(
    { length: 12 },
    (_, pc) => `<option value="${pc}"${pc === state.pc ? ' selected' : ''}>${esc(rootLabel(pc))}</option>`,
  ).join('');
  const scaleOptions = SCALES.map(
    (s) => `<option value="${s.id}"${s.id === state.scale ? ' selected' : ''}>${esc(s.name)}</option>`,
  ).join('');
  const prefs: [SpellingPref, string][] = [
    ['auto', '自動（調号が少ない方）'],
    ['sharp', '♯で書く'],
    ['flat', '♭で書く'],
  ];
  const prefRadios = prefs
    .map(
      ([v, l]) =>
        `<label class="sc-radio"><input type="radio" name="sc-pref" value="${v}"${v === state.pref ? ' checked' : ''}> ${esc(l)}</label>`,
    )
    .join('');

  root.innerHTML = `
<div class="sc-controls">
  <label class="sc-field"><span>主音（キー）</span><select id="sc-root">${rootOptions}</select></label>
  <label class="sc-field"><span>スケール</span><select id="sc-scale">${scaleOptions}</select></label>
  <fieldset class="sc-pref" id="sc-pref"><legend>黒鍵の主音の表記</legend>${prefRadios}</fieldset>
</div>
<div class="sc-out" id="sc-out"></div>
<p class="sc-live" id="sc-live" aria-live="polite"></p>`;

  const rootSel = root.querySelector<HTMLSelectElement>('#sc-root')!;
  const scaleSel = root.querySelector<HTMLSelectElement>('#sc-scale')!;
  const prefSet = root.querySelector<HTMLFieldSetElement>('#sc-pref')!;
  const out = root.querySelector<HTMLDivElement>('#sc-out')!;
  const live = root.querySelector<HTMLParagraphElement>('#sc-live')!;

  const update = () => {
    const pc = Number(rootSel.value);
    const scale = scaleSel.value as ScaleId;
    const pref = (prefSet.querySelector<HTMLInputElement>('input:checked')?.value ?? 'auto') as SpellingPref;
    prefSet.disabled = !isBlackKey(pc);
    const chart = buildChart(pc, scale, pref);
    out.innerHTML = render(chart);
    live.textContent = `${chart.rootName} ${chart.scale.short}: ${chart.notes.map((n) => n.name).join(' ')}`;
    const q = new URLSearchParams({ root: String(pc), scale });
    if (pref !== 'auto') q.set('spell', pref);
    history.replaceState(null, '', `${location.pathname}?${q.toString()}`);
  };

  root.addEventListener('change', update);
  out.addEventListener('click', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-midis]');
    if (!btn) return;
    const midis = btn.dataset.midis!.split(',').map(Number);
    if (btn.classList.contains('sc-play')) playSequence(midis);
    else playChord(midis);
  });
  update();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
