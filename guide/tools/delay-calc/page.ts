// ============================================================================
// guide/tools/delay-calc/page.ts
// ディレイタイム計算（/tools/delay-calc/）のページ。画面の処理は app.ts、計算は logic.ts。
// JavaScript が無くても内容が読めるよう、BPM120 の早見表はビルド時に logic.ts で計算して本文に入れる。
// ============================================================================

import { note, toolCta } from '../../render';
import type { ToolDef } from '../types';
import { toolScript } from '../types';
import { formatHz, formatMs, noteTable, VARIANTS } from './logic';

const STATIC_BPM = 120;

function staticTable(bpm: number): string {
  const head = VARIANTS.map((v) => `<th scope="col">${v.label}</th>`).join('');
  const rows = noteTable(bpm)
    .map(
      (r) =>
        `<tr><th scope="row">${r.note.label}<span class="dc-frac">${r.note.fraction}</span></th>${r.cells
          .map((c) => `<td><span class="dc-ms">${formatMs(c.ms)} ms</span><span class="dc-hz">${formatHz(c.hz)} Hz</span></td>`)
          .join('')}</tr>`
    )
    .join('');
  return `<div class="table-wrap"><table class="dc-table"><caption>BPM${bpm}のときの音符の長さ（ms）と周波数（Hz）</caption><thead><tr><th scope="col">音符</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

const EXTRA_STYLE = `
.dc-tool{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px;margin:16px 0 24px}
.dc-controls{display:flex;flex-wrap:wrap;gap:12px 16px;align-items:flex-end}
.dc-field{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--muted);min-width:0}
.dc-field input,.dc-field select{font:inherit;font-size:16px;color:var(--text);background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:8px 10px;min-width:0}
.dc-field input[type=number]{width:7.5em}
.dc-field input:focus-visible,.dc-field select:focus-visible,.dc-btn:focus-visible,.dc-copy:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.dc-field input[aria-invalid=true]{border-color:var(--amber)}
.dc-btn{font:inherit;font-size:15px;font-weight:700;background:var(--accent);color:var(--accent-ink);border:0;border-radius:999px;padding:9px 16px;cursor:pointer;touch-action:manipulation}
.dc-btn.secondary{background:var(--surface-2);color:var(--text);border:1px solid var(--border);font-weight:400}
.dc-status{font-size:13px;color:var(--muted);margin:8px 0 0;min-height:1.6em}
.dc-status.error{color:var(--amber)}
.dc-summary{display:flex;flex-wrap:wrap;gap:8px 20px;margin:12px 0 0;padding:10px 12px;background:var(--surface-2);border-radius:8px;font-size:14px}
.dc-summary strong{font-size:16px}
.dc-table td{vertical-align:top;padding:6px 8px}
.dc-table th[scope=row]{font-weight:600;padding-right:8px}
.dc-frac{display:block;font-size:11px;color:var(--muted);font-weight:400;line-height:1.3}
.dc-ms,.dc-hz,.dc-smp{display:block;font-variant-numeric:tabular-nums;line-height:1.5}
.dc-hz,.dc-smp{font-size:12px;color:var(--muted)}
.dc-copy{font:inherit;color:inherit;background:none;border:0;padding:1px 4px;margin:0 -4px;border-radius:4px;cursor:pointer;text-align:left;display:block;font-variant-numeric:tabular-nums}
.dc-copy:hover{background:var(--accent-soft);color:var(--accent)}
.dc-copy.dc-ms{font-weight:600}
.dc-tool h3{margin:20px 0 6px;font-size:16px}
.dc-tool p{margin:6px 0}
.dc-hint{font-size:13px;color:var(--muted)}
.dc-result{font-size:18px;font-weight:700;margin:8px 0 0}
.dc-result .dc-copy{display:inline-block;margin:0;color:var(--accent)}
.dc-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--text);color:var(--bg);padding:8px 16px;border-radius:999px;font-size:14px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:10;max-width:calc(100vw - 32px)}
.dc-toast.show{opacity:1}
.dc-table caption{white-space:normal}
@media (max-width:480px){.dc-tool{padding:12px}.dc-table{font-size:13px}.dc-table td,.dc-table th{padding:6px 4px}.dc-table th:first-child{padding-left:8px}.dc-hz,.dc-smp{font-size:11px}}
`;

const description =
  'BPMを入れるだけで、全音符〜64分音符（付点・3連符つき）のディレイタイムをms・Hz・サンプル数で一覧表示。タップテンポ、拍子ごとの1小節の長さ、リバーブのプリディレイとディケイの目安、msからのBPM逆算にも対応した無料ツールです。';

export const tool: ToolDef = {
  id: 'delay-calc',
  name: 'ディレイタイム計算',
  page: {
    path: 'tools/delay-calc/',
    title: 'ディレイタイム計算｜BPMから音符ごとのms・Hzを一覧（リバーブ目安つき）',
    description,
    summary: 'BPMから音符ごとのディレイタイム（ms・Hz）を一覧表示。付点・3連符、タップテンポ、リバーブの目安つき。',
    published: '2026-12-04',
    scripts: [toolScript('delay-calc')],
    extraStyle: EXTRA_STYLE,
    body: `
<p class="lead">BPM（テンポ）を入れると、全音符から64分音符まで、通常・付点・3連符それぞれの長さをミリ秒（ms）と周波数（Hz）で一覧にします。ディレイやLFOの設定、リバーブのプリディレイ決めにどうぞ。計算はブラウザの中だけで行い、入力した内容が外部に送信されることはありません。</p>

<div id="tool-root" class="dc-tool">
<p class="dc-hint">JavaScript を有効にすると、好きなBPMで計算できます。下の「BPM120の早見表」はそのまま参照できます。</p>
</div>

<h2>使い方</h2>
<ol>
<li><strong>BPMを入力</strong>します（20〜400、小数もOK）。曲のテンポが分からないときは、曲に合わせて「タップ」ボタンを4回以上押すと、押した間隔の平均からBPMを出します。2秒あけると数え直しになります。</li>
<li>表から使いたい音符の長さを探します。<strong>数値をクリック（タップ）するとコピー</strong>されるので、プラグインの入力欄にそのまま貼り付けられます。</li>
<li>必要に応じて拍子（4/4・3/4・6/8）を選ぶと、1小節の長さとリバーブの目安がその拍子で計算されます。サンプル数を表示すると、44.1kHz・48kHzでのサンプル数も確認できます。</li>
<li>すでに決まっているディレイタイム（ms）から、それが何BPMの何分音符にあたるかを逆算することもできます。</li>
</ol>

<h2>BPM120の早見表</h2>
<p>よく使う BPM120 での値です。ほかのテンポは上のツールで計算できます。</p>
${staticTable(STATIC_BPM)}

<h2>ディレイタイムの計算式</h2>
<p>基準になるのは4分音符の長さです。BPMは「1分間（60,000ms）に4分音符がいくつ入るか」なので、</p>
<p><code>4分音符の長さ（ms）＝ 60000 ÷ BPM</code></p>
<p>になります。ほかの音符は、これを倍・半分にしていくだけです。</p>
<ul>
<li>8分音符＝4分音符 ÷ 2、16分音符＝4分音符 ÷ 4 …</li>
<li><strong>付点</strong>はもとの音符の1.5倍（付点8分＝8分音符＋16分音符）</li>
<li><strong>3連符</strong>はもとの音符の2/3倍（3連8分3つで4分音符1つ分）</li>
</ul>
<p>BPM120で計算すると次のとおりです。</p>
<ul>
<li>4分音符：60000 ÷ 120 ＝ <strong>500ms</strong></li>
<li>8分音符：500 ÷ 2 ＝ <strong>250ms</strong></li>
<li>付点8分音符：250 × 1.5 ＝ <strong>375ms</strong></li>
<li>3連8分音符：250 × 2/3 ≒ <strong>166.7ms</strong></li>
</ul>
<p>Hz（ヘルツ）は「1秒間に何回くり返すか」なので、<code>1000 ÷ ms</code> で求めます。BPM120の4分音符（500ms）なら 2Hz、16分音符（125ms）なら 8Hz です。</p>

<h2>付点8分ディレイがよく使われる理由</h2>
<p>ギターやシンセ、ボーカルのディレイでは、4分や8分と並んで<strong>付点8分</strong>がよく選ばれます。付点8分は16分音符3つ分の長さなので、やまびこ（反復音）が拍の頭からずれた位置に返ってきます。</p>
<ul>
<li>8分音符で弾いたフレーズに付点8分のディレイをかけると、元の音の<strong>すき間に反復音が入り</strong>、16分音符で細かく刻んでいるようなリズムが生まれます。</li>
<li>元の音と反復音が同じタイミングで重なりにくいので、ディレイを深めにかけても<strong>フレーズが聞き取りやすい</strong>傾向があります。</li>
</ul>
<p>とはいえ、どの長さが合うかはフレーズ次第です。メロディが細かい曲では付点8分だと反復音がうるさく感じることもあるので、4分や付点4分、3連符なども聴き比べて選んでください。</p>

<h2>リバーブのプリディレイとディケイの考え方</h2>
<p><strong>プリディレイ</strong>は、元の音が鳴ってから残響が始まるまでの待ち時間です。少し空けると、元の音の立ち上がり（アタック）が残響に埋もれにくくなり、ボーカルなどの輪郭が保ちやすくなります。数ms〜数十ms程度から試すことが多く、テンポに合わせたい場合は64分音符や32分音符の長さがひとつの目安になります（BPM120なら約31ms・約63ms）。長くしすぎると、残響が元の音から離れたエコーのように聞こえることがあります。</p>
<p><strong>ディケイ（リバーブタイム）</strong>は残響が消えていくまでの長さです。テンポに合わせるなら、「1/2小節」「1小節」「2小節」など、次のフレーズや次の小節の頭までに残響がおさまる長さを基準にし、そこからプリディレイの分を引いた値を最初の設定にする考え方があります。テンポが速い曲や音数が多い曲では短め、バラードなどゆったりした曲では長めが合わせやすいです。</p>
${note('<p>ツールのリバーブ欄の数値は、あくまで<strong>出発点（目安）</strong>です。プラグインの「Decay」「Time」が何を表すか（音が60dB下がるまでの時間など）は製品によって違い、実際に聞こえる残響の長さとは一致しないこともあります。最後は曲の中で聴きながら調整してください。</p>')}

<h2>よくある質問</h2>
<h3>Q. DAWやプラグインのテンポ同期（Sync）機能があれば、このツールは不要ですか？</h3>
<p>テンポ同期できるプラグインなら、音符の長さを選ぶだけで済むので、そちらが手軽です。このツールは、同期機能が無いプラグインや外部機材（エフェクターなど）を使うとき、リバーブのプリディレイやコンプレッサーのリリースなどms単位で指定する項目を決めるとき、同期した値から少しだけずらして調整したいとき、などに役立ちます。なお、ms で入力した値は曲の途中でテンポが変わっても自動では追従しないので、テンポが変わる曲では区間ごとに確認してください。</p>
<h3>Q. Hz表示は何に使いますか？</h3>
<p>LFO（音量やフィルター、パンなどを周期的に揺らす機能）の速さを Hz で指定するときに使います。例えば BPM120 で16分音符ごとに揺らしたいなら 8Hz、4分音符ごとなら 2Hz です。トレモロやオートパン、フィルターのうねりをテンポに合わせたいときの目安になります。</p>
<h3>Q. サンプル数はどんなときに使いますか？</h3>
<p>波形編集ソフトやサンプラーで、長さをサンプル単位で指定するときに使えます。44.1kHzなら1秒＝44,100サンプル、48kHzなら1秒＝48,000サンプルです。表示は四捨五入した整数です。</p>
<h3>Q. 6/8拍子のときの「1小節」はどう計算していますか？</h3>
<p>BPMは4分音符を1拍として計算しています。6/8拍子の1小節は8分音符6つ＝4分音符3つ分なので、3/4拍子と同じ長さになります。付点4分音符を1拍として数えるテンポ表記の場合は、ツールに入れるBPMを1.5倍にしてください。</p>

<h2>関連ページ</h2>
<ul>
<li><a href="/guide/drum-patterns/">ドラムの打ち込み入門</a>：8ビート・四つ打ち・ハーフタイムなど、テンポの土台になるリズムの基本</li>
<li><a href="/guide/lofi-chords/">Lo-Fiのコード進行と作り方</a>：ゆったりしたテンポの曲の音作りに</li>
<li><a href="/guide/kawaii-future-bass/">Kawaii Future Bassの作り方</a>：うねるシンセコードを LFO でテンポに合わせたいときに</li>
<li><a href="/tools/">便利ツールの一覧</a></li>
</ul>

${toolCta('テンポを決めたら、コード進行・伴奏・ドラム・ベースの作成やMIDI書き出しはツール本体でまとめてできます。')}
`,
  },
};
