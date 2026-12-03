// ============================================================================
// guide/tools/transpose/app.ts
// 移調ツールの画面。ページ本文の #transpose-app に入力欄・操作・結果・カポ早見表を組み立てる。
// 処理はすべてブラウザ内で行い、通信はしない。計算は logic.ts。
// ============================================================================

import {
  capoSuggestions,
  detectKeyInText,
  isOpenKey,
  keyName,
  mod12,
  normalizeShift,
  relativeMajor,
  SAMPLE_CHART,
  shiftLabel,
  transposeText,
  type Key,
  type Spelling,
  type SymbolStyle,
} from './logic';

const MAX_SHIFT = 11;

// 12キーの選択肢（値は長調の主音。平行短調も併記）
const KEY_OPTIONS = Array.from({ length: 12 }, (_, pc) => {
  const major = keyName({ tonic: pc, minor: false });
  const minor = keyName({ tonic: mod12(pc + 9), minor: true });
  if (pc === 6) return { pc, label: 'F♯／G♭（D♯m／E♭m）' };
  return { pc, label: `${major}（${minor}）` };
});

function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string> = {},
  children: (Node | string)[] = [],
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'text') el.textContent = v;
    else el.setAttribute(k, v);
  }
  for (const c of children) el.append(c);
  return el;
}

function radioGroup(name: string, legend: string, options: [string, string][], checked: string): HTMLFieldSetElement {
  const fs = h('fieldset', { class: 'tp-radios' }, [h('legend', { text: legend })]);
  for (const [value, label] of options) {
    const input = h('input', { type: 'radio', name, value });
    if (value === checked) input.checked = true;
    fs.append(h('label', {}, [input, label]));
  }
  return fs;
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 下の方法を試す
  }
  const ta = h('textarea', { readonly: '', 'aria-hidden': 'true' });
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.top = '-1000px';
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

function mount(root: HTMLElement): void {
  let shift = 0;
  let original: 'auto' | number = 'auto';
  let spelling: Spelling = 'auto';
  let symbols: SymbolStyle = 'input';
  let capo = 0;

  // --- 入力 ---
  const input = h('textarea', {
    id: 'tp-input',
    rows: '8',
    spellcheck: 'false',
    wrap: 'off',
    autocapitalize: 'off',
    autocomplete: 'off',
    placeholder: '例）\nFM7  G7  Em7  Am\nC/E  F  G7sus4  C',
    'aria-describedby': 'tp-input-hint',
  });
  const sampleBtn = h('button', { type: 'button', class: 'tp-btn', text: 'サンプルを入れる' });
  const clearBtn = h('button', { type: 'button', class: 'tp-btn', text: 'クリア' });
  const inputBlock = h('div', { class: 'tp-block' }, [
    h('label', { for: 'tp-input', class: 'tp-label', text: 'コード譜（ここに貼り付け）' }),
    h('p', {
      id: 'tp-input-hint',
      class: 'tp-hint',
      text: 'コードは空白・「|」・「-」・「→」で区切って入力します。歌詞の行はそのまま残ります。',
    }),
    input,
    h('div', { class: 'tp-row' }, [sampleBtn, clearBtn]),
  ]);

  // --- 移調する幅 ---
  const downBtn = h('button', { type: 'button', class: 'tp-btn tp-step', 'aria-label': '半音下げる', text: '−' });
  const upBtn = h('button', { type: 'button', class: 'tp-btn tp-step', 'aria-label': '半音上げる', text: '+' });
  const shiftSelect = h('select', { id: 'tp-shift' });
  for (let s = MAX_SHIFT; s >= -MAX_SHIFT; s--) shiftSelect.append(h('option', { value: String(s), text: shiftLabel(s) }));
  const shiftBlock = h('div', { class: 'tp-block' }, [
    h('label', { for: 'tp-shift', class: 'tp-label', text: '移調する幅（半音の数）' }),
    h('div', { class: 'tp-row tp-shift' }, [downBtn, shiftSelect, upBtn]),
  ]);

  // --- キーで指定 ---
  const origSelect = h('select', { id: 'tp-orig' });
  const autoOption = h('option', { value: 'auto', text: '自動で推定' });
  origSelect.append(autoOption);
  const targetSelect = h('select', { id: 'tp-target' });
  for (const o of KEY_OPTIONS) {
    origSelect.append(h('option', { value: String(o.pc), text: o.label }));
    targetSelect.append(h('option', { value: String(o.pc), text: o.label }));
  }
  const keyInfo = h('p', { class: 'tp-keyinfo', 'aria-live': 'polite' });
  const keyBlock = h('div', { class: 'tp-block' }, [
    h('div', { class: 'tp-keys' }, [
      h('div', {}, [h('label', { for: 'tp-orig', class: 'tp-label', text: '元のキー' }), origSelect]),
      h('span', { class: 'tp-arrow', 'aria-hidden': 'true', text: '→' }),
      h('div', {}, [h('label', { for: 'tp-target', class: 'tp-label', text: '移調後のキー' }), targetSelect]),
    ]),
    keyInfo,
  ]);

  // --- 表記 ---
  const spellingGroup = radioGroup(
    'tp-spelling',
    '♯／♭の使い分け',
    [
      ['auto', '自動（キーに合わせる）'],
      ['sharp', '♯で表記'],
      ['flat', '♭で表記'],
    ],
    spelling,
  );
  const symbolGroup = radioGroup(
    'tp-symbols',
    '記号の文字',
    [
      ['input', '入力に合わせる'],
      ['unicode', '♯ ♭（記号）'],
      ['ascii', '# b（半角英数）'],
    ],
    symbols,
  );
  const optsBlock = h('div', { class: 'tp-block tp-opts' }, [spellingGroup, symbolGroup]);

  // --- 結果 ---
  const output = h('pre', {
    id: 'tp-output',
    class: 'tp-output',
    tabindex: '0',
    'aria-labelledby': 'tp-out-title',
  });
  const outTitle = h('span', { class: 'tp-label', id: 'tp-out-title', text: '移調した結果' });
  const copyBtn = h('button', { type: 'button', class: 'tp-btn tp-primary', text: '結果をコピー' });
  const copyStatus = h('span', { class: 'tp-status', role: 'status' });
  const outBlock = h('div', { class: 'tp-block' }, [
    h('div', { class: 'tp-row tp-out-head' }, [outTitle, copyBtn, copyStatus]),
    output,
  ]);

  // --- カポ ---
  const capoTitle = h('h3', { class: 'tp-capo-title', text: 'ギターのカポ早見表' });
  const capoNote = h('p', { class: 'tp-hint' });
  const capoBody = h('tbody');
  const capoTable = h('div', { class: 'table-wrap' }, [
    h('table', {}, [
      h('thead', {}, [
        h('tr', {}, [
          h('th', { scope: 'col', text: 'カポの位置' }),
          h('th', { scope: 'col', text: '押さえる形' }),
          h('th', { scope: 'col', text: '結果の表示' }),
        ]),
      ]),
      capoBody,
    ]),
  ]);
  const capoBlock = h('div', { class: 'tp-block tp-capo' }, [capoTitle, capoNote, capoTable]);

  root.replaceChildren(h('div', { class: 'tp' }, [inputBlock, shiftBlock, keyBlock, optsBlock, outBlock, capoBlock]));

  function currentOriginal(detected: Key | null): Key | null {
    if (original === 'auto') return detected;
    // 推定したキーの平行調を選んだときは、短調として扱う（カポの形を Am などにするため）
    const minor = !!detected && detected.minor && relativeMajor(detected) === original;
    return minor ? { tonic: mod12(original + 9), minor: true } : { tonic: original, minor: false };
  }

  function update(): void {
    const text = input.value;
    const detected = detectKeyInText(text);
    const originalKey = currentOriginal(detected);
    const base = { spelling, symbols, originalKey };
    const result = transposeText(text, { shift, ...base });

    shiftSelect.value = String(shift);
    downBtn.disabled = shift <= -MAX_SHIFT;
    upBtn.disabled = shift >= MAX_SHIFT;
    autoOption.textContent = detected ? `自動で推定（${keyName(detected)}）` : '自動で推定';
    origSelect.value = String(original);

    const target = result.targetKey;
    targetSelect.disabled = !target;
    if (target) targetSelect.value = String(relativeMajor(target));

    // キーの説明
    if (!text.trim()) {
      keyInfo.textContent = 'コード譜を入力すると、キーを推定して表示します。';
    } else if (result.chordCount === 0) {
      keyInfo.textContent = 'コードが見つかりませんでした。コードの行は、コード名を空白や「|」で区切って入力してください。';
    } else if (originalKey && target) {
      const how = original === 'auto' ? '（推定）' : '';
      keyInfo.textContent = `元のキー：${keyName(originalKey)}${how} → 移調後：${keyName(target, result.flat)}　${shiftLabel(shift)}`;
    }

    // カポ
    const suggestions = target ? capoSuggestions(target) : [];
    if (!suggestions.some((s) => s.capo === capo)) capo = 0;
    capoBody.replaceChildren();
    if (target) {
      const tName = keyName(target, result.flat);
      capoTitle.textContent = `ギターのカポ早見表（キー${tName}）`;
      capoNote.textContent = isOpenKey(target)
        ? `キー${tName}はカポなしでも開放弦のコードで弾きやすいキーです。別の響きにしたいときは下の位置も試せます。`
        : `キー${tName}は、カポを使うと開放弦のコードの形で弾けます。「この形で表示」を押すと、結果をカポで押さえる形のコードに切り替えます。`;
      const rows: { capo: number; label: string; shape: string }[] = [
        { capo: 0, label: 'なし', shape: `${tName}（実際の音）` },
        ...suggestions.map((s) => ({ capo: s.capo, label: `${s.capo}フレット`, shape: `${s.shapeName}の形` })),
      ];
      for (const r of rows) {
        const btn = h('button', {
          type: 'button',
          class: 'tp-btn tp-small',
          'aria-pressed': String(r.capo === capo),
          text: r.capo === 0 ? '実際の音で表示' : 'この形で表示',
        });
        btn.addEventListener('click', () => {
          capo = r.capo;
          update();
        });
        capoBody.append(
          h('tr', {}, [h('th', { scope: 'row', text: r.label }), h('td', { text: r.shape }), h('td', {}, [btn])]),
        );
      }
      if (suggestions.length === 0) {
        capoBody.append(h('tr', {}, [h('td', { colspan: '3', text: 'カポ1〜7で開放弦の形になる位置はありません。' })]));
      }
    } else {
      capoTitle.textContent = 'ギターのカポ早見表';
      capoNote.textContent = 'コード譜を入力すると、移調後のキーに合わせたカポの位置を表示します。';
    }

    // 結果（カポを選んだときは押さえる形のコード）
    const shown = capo > 0 ? transposeText(text, { shift: shift - capo, ...base }) : result;
    outTitle.textContent =
      capo > 0 && shown.targetKey
        ? `カポ${capo}で押さえるコード（${keyName(shown.targetKey)}の形）`
        : '移調した結果';
    output.replaceChildren();
    if (!text) {
      output.append(h('span', { class: 'tp-placeholder', text: 'ここに移調した結果が表示されます。' }));
    } else {
      for (const p of shown.parts) output.append(p.chord ? h('span', { class: 'tp-chord', text: p.text }) : p.text);
    }
    copyBtn.disabled = !text;
    copyStatus.textContent = '';
  }

  function setShift(s: number): void {
    shift = Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, s));
    update();
  }

  input.addEventListener('input', update);
  sampleBtn.addEventListener('click', () => {
    input.value = SAMPLE_CHART;
    update();
  });
  clearBtn.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  downBtn.addEventListener('click', () => setShift(shift - 1));
  upBtn.addEventListener('click', () => setShift(shift + 1));
  shiftSelect.addEventListener('change', () => setShift(Number(shiftSelect.value)));
  origSelect.addEventListener('change', () => {
    original = origSelect.value === 'auto' ? 'auto' : Number(origSelect.value);
    update();
  });
  targetSelect.addEventListener('change', () => {
    const originalKey = currentOriginal(detectKeyInText(input.value));
    if (!originalKey) return;
    setShift(normalizeShift(Number(targetSelect.value) - relativeMajor(originalKey)));
  });
  spellingGroup.addEventListener('change', (e) => {
    spelling = (e.target as HTMLInputElement).value as Spelling;
    update();
  });
  symbolGroup.addEventListener('change', (e) => {
    symbols = (e.target as HTMLInputElement).value as SymbolStyle;
    update();
  });
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(output.textContent ?? '');
    copyStatus.textContent = ok ? 'コピーしました' : 'コピーできませんでした。結果を選択してコピーしてください。';
  });

  update();
}

const root = document.getElementById('transpose-app');
if (root) mount(root);
