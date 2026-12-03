// ============================================================================
// guide/tools/scale-chart/page.ts
// スケール・コード早見表のページ（文章・メタ情報・ページ専用CSS）。
// JavaScript を実行しない検索エンジンや閲覧環境でも内容が読めるよう、
// Cメジャー・Aマイナーの表と全12キーの構成音の表を、logic.ts を使ってビルド時に静的に書き出す。
// ============================================================================

import { escapeHtml, note, toolCta } from '../../render';
import type { ToolDef } from '../types';
import { toolScript } from '../types';
import { SCALES, buildChart, type ScaleChart, type ScaleId } from './logic';

function chartTable(chart: ScaleChart, caption: string): string {
  const head = chart.notes.map((n) => `<th scope="col">${escapeHtml(n.interval)}</th>`).join('');
  const row = (label: string, cells: string[]) =>
    `<tr><th scope="row">${label}</th>${cells.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`;
  return `<div class="table-wrap"><table><caption>${escapeHtml(caption)}</caption><thead><tr><th scope="col">度数</th>${head}</tr></thead><tbody>
${row('構成音', chart.notes.map((n) => n.name))}
${row('三和音（度数）', chart.triads.map((c) => c.degree))}
${row('三和音', chart.triads.map((c) => c.name))}
${row('四和音（度数）', chart.sevenths.map((c) => c.degree))}
${row('四和音', chart.sevenths.map((c) => c.name))}
</tbody></table></div>`;
}

function allKeysTable(scaleId: ScaleId, caption: string): string {
  const rows = Array.from({ length: 12 }, (_, pc) => buildChart(pc, scaleId))
    .map(
      (c) =>
        `<tr><th scope="row">${escapeHtml(c.rootName)}</th>${c.notes
          .map((n) => `<td>${escapeHtml(n.name)}</td>`)
          .join('')}<td>${escapeHtml(c.keySignature.split('（')[0])}</td></tr>`,
    )
    .join('');
  const head = buildChart(0, scaleId)
    .notes.map((n) => `<th scope="col">${escapeHtml(n.interval)}</th>`)
    .join('');
  return `<div class="table-wrap"><table><caption>${escapeHtml(caption)}</caption><thead><tr><th scope="col">主音</th>${head}<th scope="col">調号</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

const scaleDescriptions = SCALES.map((s) => {
  const ivs = buildChart(0, s.id).notes.map((n) => n.interval).join(' ');
  return `<dt>${escapeHtml(s.name)}<span class="sc-ivs">${escapeHtml(ivs)}</span></dt><dd>${escapeHtml(s.character)}</dd>`;
}).join('\n');

const body = `
<p class="lead">主音とスケールを選ぶと、構成音（正しい♯・♭の綴り）と度数、鍵盤図、ダイアトニックコード（三和音・四和音）、調号、平行調・同主調をまとめて表示する早見表です。メジャー・マイナーから教会旋法、ペンタトニック、ブルースまで12種類のスケールに対応しています。登録不要・無料で、入力内容が外部に送信されることはありません。</p>

<section class="sc-tool" aria-label="スケール・コード早見表">
<div id="tool-root"><p class="sc-noscript">この早見表は JavaScript を使って表示します。JavaScript が無効な場合は、下の「Cメジャー・Aマイナーの早見表」と「全12キーの構成音」の表をご覧ください。</p></div>
</section>

<h2>使い方</h2>
<ol>
<li><strong>主音（キー）</strong>を選びます。黒鍵の音（C♯/D♭ など）は、♯と♭のどちらで書くかを選べます。「自動」では調号の少ないほうの綴りになります。</li>
<li><strong>スケール</strong>を選びます。選んだ内容はすぐに表示に反映されます。</li>
<li>構成音・鍵盤図・調号・関連するキーを確認します。鍵盤図では主音を濃い色で示しています。</li>
<li>7音のスケールでは、ダイアトニックコードが三和音と四和音で表示されます。コードや「スケールを再生」を押すと、ブラウザで簡単な音が鳴ります（音量にご注意ください）。</li>
</ol>
<p>表示中の主音とスケールはページのURLに反映されるので、ブックマークしておけば同じ表をすぐに開けます。</p>

<h2>スケールとダイアトニックコード</h2>
<p><strong>スケール（音階）</strong>は、曲やフレーズで中心になる音の並びです。メロディをスケールの音で作ると、そのキーらしいまとまった響きになります。</p>
<p><strong>ダイアトニックコード</strong>は、スケールの各音を根音にして、スケールの音だけを1つ飛ばしに3つ（三和音）または4つ（四和音）重ねたコードです。たとえばCメジャースケールの2番目の音Dからは D・F・A でDm、四和音なら D・F・A・C でDm7 になります。ポップスのコード進行の多くは、このダイアトニックコードを中心に組み立てられています。</p>
<h3>度数表記のルール</h3>
<p>この早見表の度数（ローマ数字）は、<strong>同じ主音のメジャースケールを基準</strong>にしています。メジャースケールより半音低い音は「♭」、高い音は「♯」を付けて表します。そのためナチュラルマイナーのコードは Im・IIdim・♭III・IVm・Vm・♭VI・♭VII となり、マイナーキーの曲の中で使われる♭VIや♭VIIが、メジャーキーの曲に借りてきた場合（<a href="/guide/borrowed-chords/">借用和音</a>）と同じ名前で読めます。コードの種類は、日本のコード譜でよく使われる書き方（M7＝メジャーセブンス、m7(♭5)＝マイナーセブンス・フラットファイブ、dim、aug など）に合わせています。度数表記そのものの考え方は<a href="/guide/degree/">度数（ディグリー）表記の解説</a>をご覧ください。</p>
<h3>音名の綴り（♯・♭）のルール</h3>
<p>7音のスケールでは、C・D・E・F・G・A・B のアルファベットを<strong>1回ずつ順番に使う</strong>のが原則です。そのため F♯メジャーの7番目の音は「F」ではなく「E♯」、G♭メジャーの4番目の音は「B」ではなく「C♭」と書きます。鍵盤上では同じ音でも、こう書くことでスケールの何番目の音かが一目で分かり、コードの構成音も3度ずつ（アルファベット1つ飛ばし）で読めます。</p>
${note(
  '<p>綴りのために調号が7個を超えてしまう調（たとえばD♯メジャーは♯が9個必要）は「理論上の調」と呼ばれ、実際の楽譜ではほとんど使われません。この早見表では、そうした綴りを選んだときは異名同音の調（D♯メジャーならE♭メジャー）に置き換えて、その旨を表示します。</p>',
)}

<h2>Cメジャー・Aマイナーの早見表</h2>
<p>代表的な2つのキーの構成音とダイアトニックコードです。CメジャーとAマイナーは調号が同じ（♯・♭なし）平行調の関係で、構成音も共通です。</p>
${chartTable(buildChart(0, 'major'), 'Cメジャー（調号なし）')}
${chartTable(buildChart(9, 'minor'), 'Aナチュラルマイナー（調号なし）')}
${chartTable(buildChart(9, 'harmonicMinor'), 'Aハーモニックマイナー（Vがメジャーになり、V7→Imの解決が強くなる）')}

<h2>全12キーの構成音</h2>
${allKeysTable('major', 'メジャースケール（12キー）')}
${allKeysTable('minor', 'ナチュラルマイナースケール（12キー）')}

<h2>各スケールの特徴と使いどころ</h2>
<p>数字は主音から見た度数（メジャースケールとの違いを♭・♯で表したもの）です。</p>
<dl class="sc-desc">
${scaleDescriptions}
</dl>
<p>スケールの音だけでメロディを作る必要はありませんが、どの音がコードと調和し、どの音が経過音として使われやすいかを知っておくと、メロディ作りが楽になります。詳しくは<a href="/guide/melody-notes/">メロディとコードの関係（コードトーン・経過音）の解説</a>をご覧ください。</p>

<h2>よくある質問</h2>
<h3>C♯とD♭はどちらで書く？</h3>
<p>一般的には<strong>調号が少なくなるほう</strong>を使います。メジャーキーなら C♯メジャー（♯7個）より D♭メジャー（♭5個）が多く使われ、マイナーキーなら D♭マイナー（♭8個の理論上の調）ではなく C♯マイナー（♯4個）を使います。F♯メジャーとG♭メジャー（どちらも6個）、D♯マイナーとE♭マイナー（どちらも6個）のように数が同じ場合はどちらも使われます。この早見表の「自動」は、調号の少ないほうを選び、同数のときは F♯メジャー・E♭マイナーのように DTM・ポップスでよく見かける綴りにしています。</p>
<h3>E♯やC♭のような見慣れない音名が出てくるのはなぜ？</h3>
<p>7音のスケールでアルファベットを1回ずつ使う原則のためです。F♯メジャーの7番目の音を F と書くと、F♯ と F の2つの「F」が並び、A（3度上）が抜けてしまいます。E♯と書けば、F♯・G♯・A♯・B・C♯・D♯・E♯ とアルファベットが順番にそろいます。DAWのピアノロールでは同じ鍵盤（F）なので、打ち込むときは気にしなくても大丈夫です。</p>
<h3>ハーモニックマイナーで「♯♯」が出るのは？</h3>
<p>♯♯はダブルシャープ（半音2つ上げる記号）です。たとえば G♯マイナーの7番目の音 F♯ を半音上げると、ハーモニックマイナーでは「F♯♯」（鍵盤上はG）になります。G と書くとアルファベットの G が2回になってしまうため、楽典上はこの綴りが正式です。</p>
<h3>キーが分からない曲のスケールを調べるには？</h3>
<p>コード進行が分かっている場合は、<a href="/tools/key-finder/">キー判定ツール</a>でキーの候補を調べてから、この早見表でそのキーのスケールとダイアトニックコードを確認すると便利です。</p>
<h3>ペンタトニックやブルースでコードが表示されないのは？</h3>
<p>ダイアトニックコードは7音のスケールの音を1つ飛ばしに重ねて作るため、5音・6音のスケールでは作れません。メジャーペンタトニックなら同じ主音のメジャー、マイナーペンタトニックやブルースなら同じ主音のマイナーを選ぶと、合わせやすいコードを確認できます。</p>

${toolCta('キーとスケールが決まったら、ツール本体でダイアトニックコードを使ったコード進行の自動生成や、伴奏・ベース・ドラムの作成、MIDI書き出しまでまとめてできます。')}
`;

const extraStyle = `
.sc-tool{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px;margin:0 0 24px}
.sc-noscript{margin:0;color:var(--muted);font-size:14px}
.sc-controls{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
.sc-field{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--muted);font-weight:600;min-width:0}
.sc-field select{font:inherit;font-size:16px;font-weight:400;color:var(--text);background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:8px 10px;width:100%;min-width:0}
.sc-pref{grid-column:1/-1;border:1px solid var(--border);border-radius:8px;padding:6px 12px 8px;margin:0;display:flex;flex-wrap:wrap;gap:4px 16px;font-size:14px}
.sc-pref legend{font-size:13px;color:var(--muted);font-weight:600;padding:0 4px}
.sc-pref:disabled{opacity:.5}
.sc-radio{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
.sc-title{margin:8px 0 10px;font-size:20px}
.sc-sub{display:block;font-size:12px;color:var(--muted);font-weight:400;line-height:1.6}
.sc-notice{background:var(--amber-soft);border-left:4px solid var(--amber);border-radius:6px;padding:8px 12px;font-size:14px;margin:0 0 10px}
.sc-notes{list-style:none;padding:0;margin:0 0 12px;display:flex;flex-wrap:wrap;gap:6px}
.sc-notes li{margin:0;min-width:48px;text-align:center;background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:4px 8px}
.sc-notes li.root{background:#f59e0b;border-color:#f59e0b;color:#0f172a}
.sc-notes .iv{display:block;font-size:12px;line-height:1.4;opacity:.8}
.sc-notes .nm{display:block;font-size:18px;font-weight:700;line-height:1.4}
.sc-kb{display:block;width:100%;height:auto;margin:4px 0 8px}
.sc-kb .w{fill:#ffffff;stroke:#64748b;stroke-width:1}
.sc-kb .b{fill:#1e293b;stroke:#0f172a;stroke-width:1}
.sc-kb .w.on{fill:#a5f3fc}
.sc-kb .b.on{fill:#0e7490}
.sc-kb .on.root{fill:#f59e0b}
.sc-kb .lbl{font-size:15px;font-weight:700;text-anchor:middle;fill:#0f172a;font-family:inherit}
.sc-kb .b-lbl{font-size:13px;fill:#ffffff}
.sc-kb .b-lbl.root{fill:#0f172a}
.sc-legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--muted);margin:0 0 8px}
.sc-legend i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px;border:1px solid #64748b}
.sc-legend .lr{background:#f59e0b}.sc-legend .ls{background:#a5f3fc}
.sc-play,.sc-chord{font:inherit;color:var(--text);background:var(--surface-2);border:1px solid var(--border);border-radius:8px;cursor:pointer}
.sc-play{padding:6px 14px;font-weight:600;font-size:14px}
.sc-play:hover,.sc-chord:hover{border-color:var(--accent)}
.sc-play:focus-visible,.sc-chord:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sc-keys{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0 0 12px;font-size:15px}
.sc-keys dt{color:var(--muted);font-size:13px;font-weight:600;padding-top:2px}
.sc-keys dd{margin:0;min-width:0}
.sc-char{font-size:14px;color:var(--muted);margin:0 0 8px}
.sc-h{font-size:15px;margin:16px 0 8px}
.sc-chords{list-style:none;padding:0;margin:0 0 8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}
.sc-chords li{margin:0}
.sc-chord{width:100%;padding:6px 4px;text-align:center;line-height:1.35}
.sc-chord .deg{display:block;font-size:12px;color:var(--muted)}
.sc-chord .name{display:block;font-size:16px;font-weight:700;word-break:break-all}
.sc-chord .tones{display:block;font-size:11px;color:var(--muted);word-break:break-all}
.sc-hint{font-size:13px;color:var(--muted);margin:4px 0 0}
.sc-live{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;margin:0}
.sc-desc dt{font-weight:700;margin-top:14px}
.sc-desc .sc-ivs{margin-left:8px;font-weight:400;font-size:13px;color:var(--muted)}
.sc-desc dd{margin:2px 0 0}
@media (max-width:480px){.sc-tool{padding:12px}.sc-notes{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}.sc-notes li{min-width:0;padding:4px 0}.sc-notes .nm{font-size:16px}.sc-controls{grid-template-columns:1fr}.sc-chords{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}}
`;

export const tool: ToolDef = {
  id: 'scale-chart',
  name: 'スケール・コード早見表',
  page: {
    path: 'tools/scale-chart/',
    title: 'スケール・コード早見表｜全キーの音名・鍵盤図・ダイアトニックコード',
    description:
      '主音とスケールを選ぶだけで、構成音の正しい♯・♭表記と度数、鍵盤図、ダイアトニックコード（三和音・7th）、調号、平行調・同主調を表示する無料の早見表。メジャー・マイナー・教会旋法・ペンタトニック・ブルースの12種類に対応。',
    summary:
      '全12キー×12種類のスケールの構成音・鍵盤図・ダイアトニックコード・調号・平行調/同主調をまとめて確認できる早見表。',
    published: '2026-12-04',
    body,
    scripts: [toolScript('scale-chart')],
    extraStyle,
  },
};
