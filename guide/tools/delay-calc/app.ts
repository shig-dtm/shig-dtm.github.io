// ============================================================================
// guide/tools/delay-calc/app.ts
// ディレイタイム計算の画面。#tool-root の中身を作り、入力のたびに表を描き直す。
// 計算は logic.ts。通信はせず、すべてブラウザの中で完結する。
// ============================================================================

import {
  addTap,
  barMs,
  BPM_MAX,
  BPM_MIN,
  bpmFromMs,
  bpmFromTaps,
  findMeter,
  findNote,
  formatBpm,
  formatHz,
  formatMs,
  METERS,
  msToSamples,
  NOTE_VALUES,
  noteTable,
  parseBpm,
  parsePositive,
  preDelayOptions,
  reverbTails,
  roundTo,
  TAP_RESET_MS,
  VARIANTS,
  type Variant,
} from './logic';

const DEFAULT_BPM = 120;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  children: (Node | string)[] = []
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  for (const c of children) node.append(c);
  return node;
}

// ---------------------------------------------------------------------------
// コピーとトースト
// ---------------------------------------------------------------------------

let toastTimer: number | undefined;
function showToast(toast: HTMLElement, text: string): void {
  toast.textContent = text;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 1600);
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 下の方法で試す
  }
  const ta = el('textarea', { value: text });
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

/** クリックでコピーできる数値。value がコピーされる文字列、unit は表示だけに付ける */
function copyButton(value: string, unit: string, className: string, what: string): HTMLButtonElement {
  const b = el('button', { type: 'button', className: `dc-copy ${className}`, textContent: `${value} ${unit}` });
  b.dataset.copy = value;
  b.setAttribute('aria-label', `${what} ${value} ${unit}（クリックでコピー）`);
  return b;
}

// ---------------------------------------------------------------------------
// 画面
// ---------------------------------------------------------------------------

function mount(root: HTMLElement): void {
  root.textContent = '';

  // 入力欄
  const bpmInput = el('input', {
    id: 'dc-bpm',
    type: 'number',
    min: String(BPM_MIN),
    max: String(BPM_MAX),
    step: 'any',
    value: String(DEFAULT_BPM),
    inputMode: 'decimal',
  });
  const tapBtn = el('button', { type: 'button', className: 'dc-btn', textContent: 'タップ' });
  tapBtn.setAttribute('aria-describedby', 'dc-status');
  const meterSelect = el(
    'select',
    { id: 'dc-meter' },
    METERS.map((m) => el('option', { value: m.id, textContent: m.id }))
  );
  const sampleSelect = el('select', { id: 'dc-samples' }, [
    el('option', { value: '0', textContent: '表示しない' }),
    el('option', { value: '44100', textContent: '44.1kHz' }),
    el('option', { value: '48000', textContent: '48kHz' }),
  ]);

  const status = el('p', { id: 'dc-status', className: 'dc-status' });
  status.setAttribute('aria-live', 'polite');

  const controls = el('div', { className: 'dc-controls' }, [
    el('label', { className: 'dc-field', htmlFor: 'dc-bpm' }, [`BPM（${BPM_MIN}〜${BPM_MAX}）`, bpmInput]),
    tapBtn,
    el('label', { className: 'dc-field', htmlFor: 'dc-meter' }, ['拍子', meterSelect]),
    el('label', { className: 'dc-field', htmlFor: 'dc-samples' }, ['サンプル数', sampleSelect]),
  ]);

  const summary = el('div', { className: 'dc-summary' });

  // 一覧表
  const tbody = el('tbody');
  const caption = el('caption');
  const table = el('table', { className: 'dc-table' }, [
    caption,
    el('thead', {}, [
      el('tr', {}, [
        el('th', { scope: 'col', textContent: '音符' }),
        ...VARIANTS.map((v) => el('th', { scope: 'col', textContent: v.label })),
      ]),
    ]),
    tbody,
  ]);
  const tableWrap = el('div', { className: 'table-wrap' }, [table]);

  // リバーブの目安
  const preSelect = el('select', { id: 'dc-pre' });
  const reverbOut = el('div');
  const reverbBox = el('section', {}, [
    el('h3', { textContent: 'リバーブの目安' }),
    el('p', {
      className: 'dc-hint',
      textContent: '残響を区切りの長さに収めたい場合の出発点です。最後は耳で調整してください。',
    }),
    el('div', { className: 'dc-controls' }, [
      el('label', { className: 'dc-field', htmlFor: 'dc-pre' }, ['プリディレイ', preSelect]),
    ]),
    reverbOut,
  ]);

  // 逆算
  const msInput = el('input', { id: 'dc-rev-ms', type: 'number', min: '0', step: 'any', value: '375', inputMode: 'decimal' });
  const revNote = el('select', { id: 'dc-rev-note' });
  for (const n of NOTE_VALUES) {
    for (const v of VARIANTS) {
      revNote.append(el('option', { value: `${n.id}:${v.id}`, textContent: `${v.id === 'normal' ? '' : v.label}${n.label}` }));
    }
  }
  revNote.value = '8:dotted';
  const revOut = el('p', { className: 'dc-result' });
  revOut.setAttribute('aria-live', 'polite');
  const reverseBox = el('section', {}, [
    el('h3', { textContent: 'ms から BPM を逆算' }),
    el('div', { className: 'dc-controls' }, [
      el('label', { className: 'dc-field', htmlFor: 'dc-rev-ms' }, ['ディレイタイム（ms）', msInput]),
      el('label', { className: 'dc-field', htmlFor: 'dc-rev-note' }, ['音符', revNote]),
    ]),
    revOut,
  ]);

  const toast = el('div', { className: 'dc-toast', role: 'status' });

  root.append(controls, status, summary, tableWrap, reverbBox, reverseBox);
  document.body.append(toast);

  let bpm = DEFAULT_BPM;
  let taps: number[] = [];

  function renderTable(): void {
    const rate = Number(sampleSelect.value);
    caption.textContent = `BPM${formatBpm(bpm)}のときの音符の長さ（数値をクリックでコピー）`;
    tbody.textContent = '';
    for (const row of noteTable(bpm)) {
      const th = el('th', { scope: 'row' }, [row.note.label, el('span', { className: 'dc-frac', textContent: row.note.fraction })]);
      const tds = row.cells.map((c) => {
        const vLabel = VARIANTS.find((v) => v.id === c.variant)!.label;
        const name = `${vLabel === '通常' ? '' : vLabel}${row.note.label}`;
        const td = el('td', {}, [copyButton(formatMs(c.ms), 'ms', 'dc-ms', name), copyButton(formatHz(c.hz), 'Hz', 'dc-hz', name)]);
        if (rate) td.append(copyButton(String(msToSamples(c.ms, rate)), 'smp', 'dc-smp', `${name}（${rate / 1000}kHz）`));
        return td;
      });
      tbody.append(el('tr', {}, [th, ...tds]));
    }
  }

  function renderSummary(): void {
    const meter = findMeter(meterSelect.value);
    const bar = barMs(bpm, meter);
    summary.textContent = '';
    summary.append(
      el('span', {}, ['4分音符 ', el('strong', { textContent: `${formatMs(60000 / bpm)} ms` })]),
      el('span', {}, [`1小節（${meter.id}） `, el('strong', { textContent: `${roundTo(bar / 1000, 3).toFixed(3)} 秒` })]),
      el('span', {}, ['2小節 ', el('strong', { textContent: `${roundTo((bar * 2) / 1000, 3).toFixed(3)} 秒` })])
    );
  }

  function renderReverb(): void {
    const opts = preDelayOptions(bpm);
    const prev = preSelect.value || opts[0].note.id;
    preSelect.textContent = '';
    for (const o of opts) {
      preSelect.append(el('option', { value: o.note.id, textContent: `${o.note.label}（${formatMs(o.ms)} ms）` }));
    }
    preSelect.value = prev;
    const pre = opts.find((o) => o.note.id === preSelect.value) ?? opts[0];
    const tails = reverbTails(bpm, findMeter(meterSelect.value), pre.ms);
    const head = el('tr', {}, [
      el('th', { scope: 'col', textContent: '残響を収める長さ' }),
      el('th', { scope: 'col', textContent: '全体' }),
      el('th', { scope: 'col', textContent: 'ディケイの目安' }),
    ]);
    const rows = tails.map((t) =>
      el('tr', {}, [
        el('th', { scope: 'row', textContent: t.label }),
        el('td', {}, [copyButton(formatMs(t.totalMs), 'ms', 'dc-ms', `${t.label}`)]),
        el('td', {}, [copyButton(formatMs(t.decayMs), 'ms', 'dc-ms', `${t.label}のディケイ目安`)]),
      ])
    );
    reverbOut.textContent = '';
    reverbOut.append(
      el('p', {
        className: 'dc-hint',
        textContent: `プリディレイ ${formatMs(pre.ms)} ms。実際には数ms〜数十ms程度で使われることが多く、長すぎるとエコーのように離れて聞こえます。`,
      }),
      el('div', { className: 'table-wrap' }, [
        el('table', { className: 'dc-table' }, [
          el('caption', { textContent: 'ディケイ＝収めたい長さ − プリディレイ（目安）' }),
          el('thead', {}, [head]),
          el('tbody', {}, rows),
        ]),
      ])
    );
  }

  function renderReverse(): void {
    const ms = parsePositive(msInput.value);
    const [noteId, variant] = revNote.value.split(':') as [string, Variant];
    const n = findNote(noteId);
    const label = revNote.selectedOptions[0]?.textContent ?? n.label;
    revOut.textContent = '';
    if (ms === null) {
      msInput.setAttribute('aria-invalid', 'true');
      revOut.textContent = 'ms は 0 より大きい数で入力してください。';
      return;
    }
    msInput.removeAttribute('aria-invalid');
    const result = bpmFromMs(ms, n, variant);
    revOut.append(`${roundTo(ms, 3)}ms を${label}とすると `, copyButton(formatBpm(result), 'BPM', 'dc-bpm-out', '逆算したBPM'));
  }

  function renderAll(): void {
    renderSummary();
    renderTable();
    renderReverb();
  }

  function setStatus(text: string, error = false): void {
    status.textContent = text;
    status.classList.toggle('error', error);
  }

  bpmInput.addEventListener('input', () => {
    const v = parseBpm(bpmInput.value);
    if (v === null) {
      bpmInput.setAttribute('aria-invalid', 'true');
      setStatus(`BPMは${BPM_MIN}〜${BPM_MAX}の数で入力してください。`, true);
      return;
    }
    bpmInput.removeAttribute('aria-invalid');
    setStatus('');
    taps = [];
    bpm = v;
    renderAll();
  });

  tapBtn.addEventListener('click', () => {
    taps = addTap(taps, performance.now());
    const tapped = bpmFromTaps(taps);
    if (tapped === null) {
      setStatus(`曲に合わせてタップを続けてください（${TAP_RESET_MS / 1000}秒あけるとリセット）。`);
      return;
    }
    const clamped = Math.min(BPM_MAX, Math.max(BPM_MIN, tapped));
    bpm = roundTo(clamped, 1);
    bpmInput.value = formatBpm(bpm);
    bpmInput.removeAttribute('aria-invalid');
    setStatus(`タップ ${taps.length}回の平均：BPM ${formatBpm(bpm)}`);
    renderAll();
  });

  meterSelect.addEventListener('change', () => {
    renderSummary();
    renderReverb();
  });
  sampleSelect.addEventListener('change', renderTable);
  preSelect.addEventListener('change', renderReverb);
  msInput.addEventListener('input', renderReverse);
  revNote.addEventListener('change', renderReverse);

  root.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.dc-copy');
    if (!b || !b.dataset.copy) return;
    const ok = await copyText(b.dataset.copy);
    showToast(toast, ok ? `コピーしました：${b.dataset.copy}` : 'コピーできませんでした');
  });

  renderAll();
  renderReverse();
}

const root = document.getElementById('tool-root');
if (root) mount(root);
