// ============================================================================
// guide/tools/transpose/page.ts
// 移調ツール（/tools/transpose/）のページの文章とメタ情報。画面は app.ts が #transpose-app に組み立てる。
// ============================================================================

import { note, toolCta } from '../../render';
import type { ToolDef } from '../types';
import { toolScript } from '../types';

const SEMITONE_ROW = ['C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭', 'A', 'A♯/B♭', 'B'];

const semitoneTable = `<div class="table-wrap"><table class="tp-semitones">
<caption>C から数えた半音の数</caption>
<thead><tr><th scope="row">音名</th>${SEMITONE_ROW.map((n) => `<td>${n}</td>`).join('')}</tr></thead>
<tbody><tr><th scope="row">半音</th>${SEMITONE_ROW.map((_, i) => `<td>${i}</td>`).join('')}</tr></tbody>
</table></div>`;

const EXTRA_STYLE = `
.tp-app{margin:16px 0 32px;padding:16px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
.tp-app>p{margin:0;color:var(--muted)}
.tp{display:grid;gap:18px;min-width:0}
.tp-block{min-width:0}
.tp-label{display:block;font-weight:700;font-size:14px;margin-bottom:4px}
.tp-hint{margin:0 0 6px;color:var(--muted);font-size:13px;line-height:1.6}
.tp-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:8px}
#tp-input{display:block;width:100%;box-sizing:border-box;min-height:9em;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);color:var(--text);font:16px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;resize:vertical}
#tp-input:focus,.tp select:focus,.tp-output:focus{outline:2px solid var(--accent);outline-offset:1px}
.tp select{font:inherit;font-size:15px;color:var(--text);background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:6px 8px;max-width:100%}
.tp select:disabled{opacity:.6}
.tp-btn{font:inherit;font-size:14px;cursor:pointer;color:var(--text);background:var(--surface-2);border:1px solid var(--border);border-radius:999px;padding:6px 14px;line-height:1.5}
.tp-btn:hover:not(:disabled){border-color:var(--accent)}
.tp-btn:disabled{opacity:.45;cursor:default}
.tp-btn:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.tp-primary{background:var(--accent);color:var(--accent-ink);border-color:var(--accent);font-weight:700}
.tp-step{width:44px;height:40px;padding:0;font-size:20px;font-weight:700;border-radius:8px}
.tp-shift select{flex:1 1 180px;height:40px}
.tp-keys{display:flex;flex-wrap:wrap;align-items:flex-end;gap:8px 12px}
.tp-keys>div{flex:1 1 140px;min-width:0}
.tp-keys select{width:100%}
.tp-arrow{padding-bottom:8px;color:var(--muted)}
.tp-keyinfo{margin:8px 0 0;font-size:14px;color:var(--muted)}
.tp-opts{display:flex;flex-wrap:wrap;gap:12px}
.tp-radios{flex:1 1 240px;margin:0;border:1px solid var(--border);border-radius:8px;padding:6px 12px 10px;min-width:0}
.tp-radios legend{font-weight:700;font-size:14px;padding:0 4px}
.tp-radios label{display:inline-flex;align-items:center;gap:4px;margin:2px 14px 2px 0;font-size:14px;cursor:pointer}
.tp-radios input{accent-color:var(--accent);margin:0}
.tp-out-head{margin:0 0 6px}
.tp-out-head .tp-label{margin:0 auto 0 0}
.tp-status{font-size:13px;color:var(--accent);flex-basis:100%;text-align:right}
.tp-status:empty{display:none}
.tp-output{margin:0;min-height:5em;max-height:32em;overflow:auto;white-space:pre;padding:12px;border:1px solid var(--border);border-radius:8px;background:var(--surface-2);font:15px/1.7 ui-monospace,SFMono-Regular,Menlo,monospace}
.tp-chord{color:var(--accent);font-weight:700}
.tp-placeholder{color:var(--muted);font-family:inherit}
.tp-capo-title{margin:0 0 4px;font-size:16px}
.tp-capo .table-wrap{margin:8px 0 0}
.tp-capo td,.tp-capo th{vertical-align:middle}
.tp-small{font-size:13px;padding:3px 10px;white-space:nowrap}
.tp-small[aria-pressed="true"]{background:var(--accent-soft);border-color:var(--accent);color:var(--accent);font-weight:700}
.tp-semitones td{text-align:center;white-space:nowrap;padding:7px 8px}
@media (max-width:480px){.tp-app{padding:12px;margin-left:-4px;margin-right:-4px}}
`;

export const tool: ToolDef = {
  id: 'transpose',
  name: '移調ツール',
  page: {
    path: 'tools/transpose/',
    title: '移調ツール｜コード譜を好きなキーに一括変換（カポ早見表つき）',
    description:
      'コード譜を貼り付けるだけで、好きなキーに一括で移調できる無料ツール。半音単位でもキー指定でも移調でき、♯／♭の表記もキーに合わせて自動で選びます。分数コードやテンションにも対応し、ギターのカポ位置の早見表つきです。',
    summary: 'コード譜を貼り付けて好きなキーに一括移調。♯／♭の自動選択、分数コード対応、ギターのカポ早見表つき。',
    published: '2026-12-04',
    scripts: [toolScript('transpose')],
    extraStyle: EXTRA_STYLE,
    body: `
<p class="lead">コード譜を貼り付けて、移調する幅（半音の数）か移調後のキーを選ぶだけで、すべてのコードを一括で書き換えます。歌いやすい高さに合わせたいとき、別の楽器に合わせたいとき、ギターのカポの位置を決めたいときに使えます。入力した内容はブラウザの中だけで処理され、外部には送信されません。</p>

<div id="transpose-app" class="tp-app">
<p>移調ツールはJavaScriptを使って動きます。ツールが表示されない場合は、ブラウザのJavaScriptを有効にしてください。</p>
</div>

<h2>使い方</h2>
<ol>
<li><strong>コード譜を貼り付けます。</strong>コード名は空白・<code>|</code>・<code>-</code>・<code>→</code>で区切ります。歌詞の行が混ざっていても、コードの行だけを判定して書き換えます。まず試したいときは「サンプルを入れる」を押してください。</li>
<li><strong>移調する幅を選びます。</strong>「+」「−」のボタンで半音ずつ動かすか、一覧から選びます。「元のキー」と「移調後のキー」を選んで指定することもできます。</li>
<li><strong>結果をコピーします。</strong>書き換わったコードは色付きで表示されます。「結果をコピー」でそのまま貼り付けられます。</li>
</ol>
<p>元のキーは、入力したコードから自動で推定します。推定が実際と違うときは「元のキー」を選び直してください。<code>m7(♭5)</code>・<code>7(♭9)</code>・<code>add9</code>・<code>sus4</code> などの付加部分はそのまま残し、ルートの音だけを動かします。<code>C/E</code> や <code>ConE</code> のような分数コードは、ベースの音も同じだけ動かします。</p>
${note('<p>1行の中にコードと歌詞が混ざっていると、歌詞の行とみなして書き換えないことがあります。コードは歌詞とは別の行に書くか、<code>[C]あいうえお</code> のように角かっこで囲んでください（角かっこのコードは歌詞の行の中でも移調します）。</p>')}

<h2>移調とは</h2>
<p><strong>移調</strong>とは、曲全体をそのままの形で、別の高さ（キー）に移すことです。メロディとコードの関係は変わらないので、曲の雰囲気はそのままに、高さだけが変わります。</p>

<h3>半音の数え方</h3>
<p>1オクターブは12個の半音に分かれています。ピアノの鍵盤なら、白鍵・黒鍵を区別せずに隣の鍵盤へ1つ動くと半音1つです。</p>
${semitoneTable}
<p>たとえば C を「+2」すると D、「+3」すると E♭ になります。12個動くと1オクターブ上の同じ音に戻るので、「+9」と「−3」は（オクターブの違いを除けば）同じ移調です。歌の高さを変えるときは、上げ下げの少ない方を選ぶと自然に聞こえることが多いです。</p>

<h3>移調とキー</h3>
<p>キー C の曲を「+2」すると、キー D の曲になります。このとき、すべてのコードが同じだけ動くので、<a href="/guide/degree/">度数（ディグリー）</a>で見た進行は変わりません。たとえば王道進行 <code>IVM7 → V7 → IIIm7 → VIm</code> は、キー C なら <code>FM7 → G7 → Em7 → Am</code>、キー D なら <code>GM7 → A7 → F♯m7 → Bm</code> です。</p>
<p>なお、曲の途中でキーが変わることは<a href="/guide/modulation/">転調</a>と呼び、移調とは別のものです。移調は曲全体の高さを変える作業、転調は曲の中で使う表現です。</p>

<h2>カポを使うときの考え方</h2>
<p>ギターのカポ（カポタスト）を n フレットにつけると、すべての弦が半音 n 個ぶん高くなります。つまり、<strong>実際に鳴るキー ＝ 押さえる形のキー ＋ カポの位置</strong>です。</p>
<ul>
<li>キー E♭ の曲：カポ1で D の形、カポ3で C の形、カポ6で A の形で弾けます。</li>
<li>キー B♭ の曲：カポ1で A の形、カポ3で G の形で弾けます。</li>
</ul>
<p>ギターでは、開放弦を使えるキー（C・G・D・A・E、マイナーなら Am・Em・Dm）が押さえやすく、よく響きます。ツールの「カポ早見表」は、移調後のキーをこれらの形で弾けるカポの位置（1〜7フレット）を表示します。「この形で表示」を押すと、結果をカポで押さえる形のコードに切り替えられます。</p>
<p>同じキーでも、カポの位置が高いほど明るく軽い響きに、低いほど太い響きになります。弾き語りなら、押さえやすさと響きの両方で選んでみてください。</p>

<h2>よくある質問</h2>
<h3>♯と♭、どちらで書くべき？</h3>
<p>C♯ と D♭ のように、名前は違っても同じ高さの音（異名同音）なので、鳴る音はどちらでも同じです。ただ、楽譜やコード譜はキーに合わせて書くと読みやすくなります。一般に、F・B♭・E♭・A♭・D♭ のキー（と、その平行調の Dm・Gm・Cm・Fm・B♭m）は ♭、G・D・A・E・B のキー（と Em・Bm・F♯m・C♯m・G♯m）は ♯ で書きます。ツールは「自動」でこの使い分けをし、「♯で表記」「♭で表記」で切り替えることもできます。</p>

<h3>分数コード（オンコード）はどうなる？</h3>
<p>上のコードとベースの音を、同じ幅だけ移調します。たとえば <code>C/E</code> を「+2」すると <code>D/F♯</code> です。<code>ConE</code> のような「on」の書き方にも対応しています。分数コードの読み方は<a href="/guide/slash-chords/">分数コードの解説</a>を参考にしてください。</p>

<h3>DAWやコード譜サイトに貼り付けると ♯ が文字化けする</h3>
<p>「記号の文字」で「# b（半角英数）」を選ぶと、<code>F#m</code> や <code>Bb</code> のように半角の記号で出力します。初期設定の「入力に合わせる」では、入力に使われていた記号に合わせます。</p>

<h3>入力したコード譜はどこかに送信される？</h3>
<p>送信されません。移調の計算はすべてブラウザの中で行っています。</p>

${toolCta('移調したキーでコード進行を鳴らしてみたいときや、伴奏・ベース・ドラムを付けてMIDIで書き出したいときは、ツール本体が使えます。')}
`,
  },
};
