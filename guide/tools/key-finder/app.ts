// ============================================================================
// guide/tools/key-finder/app.ts
// キー判定ツールの画面の処理。入力欄とサンプルボタンは page.ts の HTML にあり、
// ここでは入力のたびに logic.ts で判定して結果（候補・各コードの度数・ダイアトニックコード）を描き直す。
// 通信は一切せず、ブラウザの中だけで計算する。
// ============================================================================

import {
  chordDisplayName,
  degreeRoman,
  diatonicChords,
  findKey,
  japaneseKeyName,
  keyName,
  keyShortName,
  keySignatureText,
  relativeKey,
  type Category,
  type KeyResult,
} from './logic';

function esc(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);
}

const CATEGORY_CLASS: Record<Category, string> = {
  diatonic: 'kf-cat-diatonic',
  harmonic: 'kf-cat-diatonic',
  blues: 'kf-cat-diatonic',
  secondary: 'kf-cat-secondary',
  borrowed: 'kf-cat-borrowed',
  passing: 'kf-cat-other',
  chromatic: 'kf-cat-other',
  outside: 'kf-cat-outside',
};

function formatPoints(p: number): string {
  const s = Number.isInteger(p) ? String(p) : p.toFixed(1);
  return p > 0 ? `+${s}` : s;
}

function candidateHtml(r: KeyResult, rank: number): string {
  const pct = Math.round(r.fit * 100);
  const rel = relativeKey(r.key);
  return `<li class="kf-cand${rank === 0 ? ' kf-cand-top' : ''}">
<div class="kf-cand-head"><span class="kf-rank">${rank + 1}位</span><strong class="kf-key">${esc(keyName(r.key))}</strong><span class="kf-ja">${esc(japaneseKeyName(r.key))}</span></div>
<div class="kf-meta">調号：${esc(keySignatureText(r.key))} ／ 平行調：${esc(keyShortName(rel))}</div>
<div class="kf-fit"><div class="kf-bar" aria-hidden="true"><span style="width:${pct}%"></span></div><span class="kf-pct">当てはまり度 ${pct}%</span></div>
</li>`;
}

function analysisTable(r: KeyResult): string {
  const rows = r.analyses
    .map((a) => {
      const input = chordDisplayName(a.chord);
      const respelled = a.nameInKey !== input ? `<span class="kf-respell">調号に合わせると ${esc(a.nameInKey)}</span>` : '';
      return `<tr><th scope="row">${esc(input)}${respelled ? `<br>${respelled}` : ''}</th><td class="kf-deg">${esc(a.degree)}</td><td><span class="kf-role ${CATEGORY_CLASS[a.category]}">${esc(a.role)}</span></td><td class="kf-pt">${formatPoints(a.points)}</td></tr>`;
    })
    .join('');
  const bonusRows = r.bonuses.length
    ? r.bonuses.map((b) => `<li>${esc(b.label)}：${formatPoints(b.points)}</li>`).join('')
    : '<li>なし</li>';
  return `<h3 class="kf-h">${esc(keyName(r.key))}として見た各コードの度数と役割</h3>
<div class="table-wrap"><table class="kf-table">
<thead><tr><th scope="col">コード</th><th scope="col">度数</th><th scope="col">役割</th><th scope="col">点</th></tr></thead>
<tbody>${rows}</tbody></table></div>
<details class="kf-details"><summary>点数の内訳（合計 ${formatPoints(Math.round(r.score * 10) / 10)} 点）</summary>
<p>各コードの点（上の表）に、次の手がかりの点を足しています。</p>
<ul>${bonusRows}</ul></details>`;
}

function diatonicHtml(r: KeyResult): string {
  const used = new Set(r.analyses.filter((a) => a.category === 'diatonic').map((a) => degreeRoman(a.chord.root - r.key.tonic)));
  const cards = diatonicChords(r.key)
    .map(
      (d) => `<li class="kf-dia${used.has(d.degree) ? ' kf-used' : ''}"><span class="kf-dia-deg">${esc(d.seventhDegree)}</span><span class="kf-dia-name">${esc(d.triadName)}</span><span class="kf-dia-7">${esc(d.seventhName)}</span><span class="kf-dia-role">${esc(d.role)}</span></li>`,
    )
    .join('');
  const note =
    r.key.mode === 'minor'
      ? '<p class="kf-small">短調は自然短音階で作ったコードです。実際の曲では、V を長三和音にした V・V7（和声的短音階）もよく使われます。</p>'
      : '';
  return `<h3 class="kf-h">${esc(keyName(r.key))}のダイアトニックコード</h3>
<p class="kf-small">上段が三和音、下段が4和音（7thコード）です。入力したコードに含まれるものに色を付けています。</p>
<ul class="kf-dia-list">${cards}</ul>${note}`;
}

function render(input: HTMLTextAreaElement, out: HTMLElement): void {
  const { parsed, ranking } = findKey(input.value);
  const parts: string[] = [];
  if (parsed.errors.length > 0) {
    parts.push(
      `<p class="kf-warn">読み取れなかったコード：${parsed.errors.map((e) => `<code>${esc(e)}</code>`).join(' ')}（判定から外しています）</p>`,
    );
  }
  if (ranking.length === 0) {
    parts.push('<p class="kf-empty">コード名を入力すると、ここにキーの候補が表示されます。</p>');
    out.innerHTML = parts.join('');
    return;
  }
  const [first, second] = ranking;
  parts.push(`<h3 class="kf-h">キーの候補</h3><ol class="kf-cands">${ranking.slice(0, 3).map(candidateHtml).join('')}</ol>`);
  const rel = relativeKey(first.key);
  if (second && second.key.tonic === rel.tonic && second.key.mode === rel.mode && first.fit - second.fit < 0.1) {
    parts.push(
      `<p class="kf-note">1位と2位は同じ調号の<strong>平行調</strong>で、点数の差がわずかです。曲の最初・最後のコードや、メロディが落ち着いて終わる音が ${esc(keyShortName(first.key))} と ${esc(keyShortName(second.key))} のどちらかで判断してください。</p>`,
    );
  }
  if (parsed.chords.length < 3) {
    parts.push('<p class="kf-note">コードが少ないと候補が絞り込めません。4つ以上入力すると判定が安定します。</p>');
  }
  parts.push(analysisTable(first));
  parts.push(diatonicHtml(first));
  out.innerHTML = parts.join('');
}

function init(): void {
  const root = document.getElementById('kf');
  const input = document.getElementById('kf-input') as HTMLTextAreaElement | null;
  const out = document.getElementById('kf-result');
  if (!root || !input || !out) return;

  const fromUrl = new URLSearchParams(location.search).get('chords');
  if (fromUrl) input.value = fromUrl;

  const update = () => render(input, out);
  input.addEventListener('input', update);

  root.querySelectorAll<HTMLButtonElement>('button[data-chords]').forEach((b) => {
    b.addEventListener('click', () => {
      input.value = b.dataset.chords ?? '';
      update();
    });
  });
  root.querySelector<HTMLButtonElement>('button[data-action="clear"]')?.addEventListener('click', () => {
    input.value = '';
    update();
    input.focus();
  });
  update();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
