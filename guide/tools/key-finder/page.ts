// ============================================================================
// guide/tools/key-finder/page.ts
// キー判定ツールのページ（文章・メタ情報・ページ専用CSS）。画面の処理は app.ts、判定は logic.ts。
// ============================================================================

import { escapeHtml, note, toolCta } from '../../render';
import type { ToolDef } from '../types';
import { toolScript } from '../types';
import { POINTS } from './logic';

const SAMPLES: { label: string; chords: string }[] = [
  { label: '王道進行', chords: 'FM7 G7 Em7 Am' },
  { label: '小室進行', chords: 'Am F G C' },
  { label: '丸サ進行', chords: 'GM7 F♯7 Bm7 Am7 D7' },
  { label: 'マイナーキー', chords: 'Am Dm E7 Am' },
  { label: 'フラット系', chords: 'E♭M7 Cm7 Fm7 B♭7' },
  { label: 'ブルース', chords: 'A7 D7 A7 E7 D7 A7' },
];

const DEFAULT_INPUT = SAMPLES[0].chords;

const TOOL_UI = `
<div class="kf" id="kf">
<label class="kf-label" for="kf-input">コード進行を入力（スペース・「-」・「|」で区切る）</label>
<textarea id="kf-input" rows="3" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="例: FM7 G7 Em7 Am">${DEFAULT_INPUT}</textarea>
<div class="kf-samples" role="group" aria-labelledby="kf-samples-label">
<span id="kf-samples-label" class="kf-samples-label">サンプル：</span>
${SAMPLES.map((s) => `<button type="button" data-chords="${escapeHtml(s.chords)}">${escapeHtml(s.label)}</button>`).join('\n')}
<button type="button" class="kf-clear" data-action="clear">クリア</button>
</div>
<div id="kf-result" class="kf-result" aria-live="polite"><p class="kf-empty">JavaScript を有効にすると、ここに判定結果が表示されます。</p></div>
</div>
`;

const p = (n: number) => (n > 0 ? `+${n}` : String(n));

const EXTRA_STYLE = `
.kf{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:16px;margin:16px 0 28px}
.kf-label{display:block;font-weight:700;font-size:14px;margin-bottom:6px}
.kf textarea{display:block;width:100%;min-height:76px;resize:vertical;font:inherit;font-size:17px;line-height:1.6;padding:10px 12px;border:1px solid var(--border);border-radius:8px;background:var(--bg);color:var(--text)}
.kf textarea:focus{outline:2px solid var(--accent);outline-offset:1px}
.kf-samples{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:10px 0 4px}
.kf-samples-label{font-size:13px;color:var(--muted)}
.kf-samples button{font:inherit;font-size:13px;line-height:1.4;padding:6px 10px;border-radius:999px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);cursor:pointer}
.kf-samples button:hover{border-color:var(--accent)}
.kf-samples button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.kf-samples .kf-clear{background:transparent;color:var(--muted)}
.kf-result{margin-top:8px}
.kf-h{font-size:16px;margin:20px 0 8px}
.kf-empty{color:var(--muted);font-size:14px;margin:12px 0 0}
.kf-warn{background:var(--amber-soft);border-left:4px solid var(--amber);border-radius:6px;padding:8px 12px;font-size:14px;margin:12px 0 0;overflow-wrap:anywhere}
.kf-note{font-size:14px;color:var(--muted);margin:8px 0}
.kf-small{font-size:13px;color:var(--muted);margin:0 0 8px}
.kf-cands{list-style:none;padding:0;margin:0;display:grid;gap:8px}
.kf-cand{border:1px solid var(--border);border-radius:10px;padding:10px 12px;background:var(--surface)}
.kf-cand-top{border-color:var(--accent);background:var(--accent-soft)}
.kf-cand-head{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px}
.kf-rank{font-size:12px;color:var(--muted)}
.kf-key{font-size:18px}
.kf-cand-top .kf-key{font-size:21px;color:var(--accent)}
.kf-ja{font-size:13px;color:var(--muted)}
.kf-meta{font-size:13px;color:var(--muted)}
.kf-fit{display:flex;align-items:center;gap:10px;margin-top:4px}
.kf-bar{flex:1;height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden;min-width:60px}
.kf-bar span{display:block;height:100%;background:var(--accent);border-radius:999px}
.kf-pct{font-size:13px;white-space:nowrap}
.kf-table th,.kf-table td{vertical-align:top}
.kf-table td:nth-child(3){white-space:normal;min-width:9em}
.kf-table td.kf-deg{font-weight:700}
.kf-table td.kf-pt{text-align:right;color:var(--muted)}
.kf-respell{font-size:12px;font-weight:400;color:var(--muted)}
.kf-role{display:inline-block;font-size:13px;padding:1px 8px;border-radius:10px;background:var(--surface-2)}
.kf-cat-secondary{background:var(--accent-soft);color:var(--text);border:1px solid var(--accent)}
.kf-cat-borrowed{background:var(--amber-soft);border:1px solid var(--amber)}
.kf-cat-other{border:1px dashed var(--muted);background:transparent}
.kf-cat-outside{border:1px dashed var(--amber);background:transparent;color:var(--amber)}
.kf-details{font-size:14px;margin:-8px 0 8px}
.kf-details summary{cursor:pointer;color:var(--accent)}
.kf-details p,.kf-details ul{margin:6px 0}
.kf-dia-list{list-style:none;padding:0;margin:0 0 8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}
.kf-dia{border:1px solid var(--border);border-radius:8px;padding:6px 4px;text-align:center;background:var(--surface);line-height:1.4}
.kf-dia span{display:block}
.kf-dia-deg{font-size:11px;color:var(--muted)}
.kf-dia-name{font-weight:700;font-size:16px}
.kf-dia-7{font-size:13px}
.kf-dia-role{font-size:10px;color:var(--muted);overflow-wrap:anywhere}
.kf-used{border-color:var(--accent);background:var(--accent-soft)}
.kf-points td:last-child{text-align:right}
@media (max-width:480px){.kf{padding:12px}.kf-table th,.kf-table td{padding:6px 8px}.kf-dia-list{grid-template-columns:repeat(auto-fill,minmax(76px,1fr))}}
`;

export const tool: ToolDef = {
  id: 'key-finder',
  name: 'キー判定ツール',
  page: {
    path: 'tools/key-finder/',
    title: 'キー判定ツール｜コード進行からキー（調）を自動で判定',
    description:
      'コード進行を入力するだけで、キー（調）の候補を当てはまり度つきで表示する無料ツール。各コードの度数（ディグリー）とトニック・ドミナントなどの役割、セカンダリードミナントや借用和音も見分けます。',
    summary: 'コード進行からキー（調）の候補を判定。各コードの度数と役割、ダイアトニックコードも表示。',
    published: '2026-12-04',
    scripts: [toolScript('key-finder')],
    extraStyle: EXTRA_STYLE,
    body: `
<p class="lead">耳コピしたコード進行や、ネットで見つけたコード譜が「何のキーなのか」を調べるツールです。コード名を入力すると、<strong>キー（調）の候補</strong>と、そのキーで見たときの<strong>各コードの度数・役割</strong>をすぐに表示します。</p>
${TOOL_UI}
${note('<p>判定はすべてブラウザの中で行い、入力したコード進行が外部に送信されることはありません。</p>')}

<h2>使い方</h2>
<ol>
<li>コード名を、スペース・「-」・「|」などで区切って入力します（例: <code>FM7 G7 Em7 Am</code>、<code>C - G - Am - F</code>）。</li>
<li>入力するたびに、キーの候補が上位3つまで表示されます。バーは「当てはまり度」で、下の「判定のしくみ」の点数から計算しています。</li>
<li>1位のキーで見たときの各コードの度数（<code>IVM7</code>・<code>V7</code> など）と役割が表に出ます。キーの調号に合わない綴り（E♭ メジャーでの <code>G♯M7</code> など）は、正しい綴り（<code>A♭M7</code>）も表示します。</li>
<li>いちばん下に、そのキーのダイアトニックコード（三和音と7thコード）の一覧が出ます。入力に含まれるコードには色が付きます。</li>
</ol>
<p><code>♯</code>・<code>#</code>・<code>♭</code>・<code>b</code> のどれでも入力できます。<code>m</code>・<code>7</code>・<code>M7</code>（<code>maj7</code>）・<code>m7</code>・<code>dim</code>・<code>m7(♭5)</code>（<code>m7-5</code>）・<code>aug</code>・<code>sus4</code>・<code>add9</code>・<code>6</code>・<code>9</code> などのよく使う表記と、<code>C/E</code> のような分数コードに対応しています。分数コードは、判定には分母のベース音ではなくコードのルートを使います。</p>

<h2>判定のしくみ</h2>
<p>長調12・短調12の合計24キーそれぞれについて、入力したコードがどれだけ自然に当てはまるかを点数にして比べています。コードごとの点数は次のとおりです。</p>
<div class="table-wrap"><table class="kf-points">
<caption>コード1つあたりの点数</caption>
<thead><tr><th scope="col">そのキーで見たときのコード</th><th scope="col">点</th></tr></thead>
<tbody>
<tr><th scope="row">ダイアトニックコード（構成音がすべてキーの音階の中）</th><td>${p(POINTS.diatonic)}</td></tr>
<tr><th scope="row">短調の V・V7（和声的短音階のドミナント。Am での E7 など）</th><td>${p(POINTS.harmonic)}</td></tr>
<tr><th scope="row">セカンダリードミナント（次のコードへ解決すれば ${p(POINTS.secondaryResolved)}）</th><td>${p(POINTS.secondary)}</td></tr>
<tr><th scope="row">借用和音（同主調から借りたコード）</th><td>${p(POINTS.borrowed)}</td></tr>
<tr><th scope="row">その他のノンダイアトニックコード（ルートは音階の中）</th><td>${p(POINTS.chromatic)}</td></tr>
<tr><th scope="row">ルートもキーの外にあるコード</th><td>${p(POINTS.outside)}</td></tr>
</tbody></table></div>
<p>さらに、キーを決める手がかりとして、<strong>最初のコードがトニック（I・Im）</strong>なら ${p(POINTS.firstTonic)}、<strong>最後のコードがトニック</strong>なら ${p(POINTS.lastTonic)}、その両方なら さらに ${p(POINTS.bothTonic)}、<strong>そのキーのドミナント（V・V7）がある</strong>と ${p(POINTS.dominantPresent)}、<strong>V→I の解決</strong>1回ごとに ${p(POINTS.resolution)} を足します。ループで使う進行を想定して、最後のコードの次は最初のコードに戻るものとして扱います。</p>
<p>「当てはまり度」は、合計点を「すべてダイアトニックコードで、手がかりもすべてそろった場合の点数」で割ったものです。平行調どうし（C メジャーと A マイナーなど）は同じダイアトニックコードを持つため、当てはまり度が近い値になることがあります。</p>

<h2>キーの見分け方</h2>
<p>ツールが使っている手がかりは、人が耳とコード譜でキーを判断するときの考え方と同じです。</p>
<h3>ダイアトニックコードを探す</h3>
<p>キーの音階（ドレミファソラシ）の音だけで作ったコードを<strong>ダイアトニックコード</strong>と呼びます。キーCなら <code>C・Dm・Em・F・G・Am・Bdim</code>（7thコードなら <code>CM7・Dm7・Em7・FM7・G7・Am7・Bm7(♭5)</code>）の7つです。コード進行の大半がどのキーのダイアトニックコードに収まるかを見れば、候補はかなり絞り込めます。度数の読み方は<a href="/guide/degree/">度数（ディグリー）表記の解説</a>を参照してください。</p>
<h3>最初と最後のコードを見る</h3>
<p>曲やセクションは、トニック（I）で始まり、トニックで終わることが多いです。最後のコードで「落ち着いた」「終わった」と感じるなら、そのコードのルートが主音である可能性が高くなります。</p>
<h3>ドミナント→トニックの流れを探す</h3>
<p><code>G7→C</code> のように、V7 から I へ進む流れ（ドミナントモーション）は、キーを強く感じさせます。特に7thコード（<code>G7</code> など）は「次に解決したいコード」をはっきり示すので、どこへ向かっているかを見ると主音が分かります。</p>
<h3>平行調の判別は難しい</h3>
<p>C メジャーと A マイナーのように、同じ調号を持つ長調と短調を<strong>平行調</strong>と呼びます。両者はダイアトニックコードがまったく同じなので、コードだけでは区別しにくいのが実際です。判断の目安は次のとおりです。</p>
<ul>
<li>Am で始まり Am で終わる、または <code>E7→Am</code>（短調の V7→Im）がある → A マイナー寄り</li>
<li>C で終わる、または <code>G7→C</code> がある → C メジャー寄り</li>
<li><a href="/guide/oudou/">王道進行</a>（<code>FM7→G7→Em7→Am</code>）のように VIm で終わってループする進行は、どちらとも取れます。メロディが落ち着く音（ドかラか）も合わせて判断しましょう。</li>
</ul>

<h2>判定が外れやすいケース</h2>
<h3>途中で転調している</h3>
<p>サビだけ半音・全音上がる曲や、Aメロとサビでキーが違う曲を一度に入力すると、両方のキーのコードが混ざって判定がぶれます。<a href="/guide/modulation/">転調</a>している曲は、セクションごとに分けて入力してください。</p>
<h3>借用和音やセカンダリードミナントが多い</h3>
<p><code>IVm</code>・<code>♭VI</code>・<code>♭VII</code> などの<a href="/guide/borrowed-chords/">借用和音</a>や、<code>III7</code>・<code>VI7</code> などの<a href="/guide/secondary-dominant/">セカンダリードミナント</a>は、ツールが見分けて役割を表示しますが、数が多いと別のキーの方が当てはまって見えることがあります。2位・3位の候補もあわせて確認してください。</p>
<h3>ブルース進行</h3>
<p>ブルースでは I7・IV7・V7 と、すべてのコードを7thコードにするのが定番です。I7 や IV7 はふつうのダイアトニックコードではないため、ツールでは「I7 と IV7 が両方ある」ときにブルースの I7・IV7 として扱っています。IV7 を使わず I7 だけが出てくる進行では、I7 を V7 と見なして IV のキー（C7 なら F メジャー）が上位に来ることがあります。</p>
<h3>別のキーへのツーファイブを含む進行</h3>
<p><a href="/guide/marusa/">丸サ進行</a>（<code>GM7→F♯7→Bm7→Am7→D7</code>）を入力すると、1位は G メジャーになります。G から見ると <code>IM7→VII7→IIIm7→IIm7→V7</code> で、キーの外のコードが F♯7 だけになるうえ、最後の <code>Am7→D7</code> が G へのツーファイブそのものだからです。解説記事では、IVM7 から始まる形（この例ならキーD）として度数を書いています。どちらのキーとして見るかは、メロディやほかのセクションで決まります。</p>
<h3>モードやコードの少ない進行</h3>
<p>ドリアンやミクソリディアンなどのモードを使った曲、2〜3個のコードを繰り返すだけの曲は、候補がいくつも並びやすくなります。コードは4つ以上、できれば1コーラス分を入力すると判定が安定します。</p>

<h2>よくある質問</h2>
<h3>短調の判定は「自然短音階」だけですか？</h3>
<p>ダイアトニックコードは自然短音階（ナチュラルマイナー）で作っていますが、短調でよく使われる長三和音の V・V7（和声的短音階のドミナント）も、ダイアトニックコードと同じ点数で扱っています。<code>Am→Dm→E7→Am</code> は A マイナーと判定されます。</p>
<h3>「当てはまり度」が100%でないのは間違っているということですか？</h3>
<p>いいえ。当てはまり度は「キーを示す手がかりがどれだけそろっているか」の目安です。セカンダリードミナントや借用和音を含む進行、トニックで始まらない進行では低めに出ますが、順位が1位なら最も当てはまるキーです。</p>
<h3>分かったキーで別のキーに移したいときは？</h3>
<p>キーが分かったら、<a href="/tools/transpose/">移調ツール</a>でコード譜を好きなキーへ移せます。歌いやすい高さに合わせるときなどに使ってください。</p>
<h3>入力したコード進行は保存・送信されますか？</h3>
<p>されません。判定はすべてお使いのブラウザの中で行っており、ページを閉じると入力内容は消えます。</p>

<h2>関連する解説</h2>
<ul>
<li><a href="/guide/degree/">度数（ディグリー）表記の読み方</a></li>
<li><a href="/guide/secondary-dominant/">セカンダリードミナントとは</a></li>
<li><a href="/guide/borrowed-chords/">借用和音とは</a></li>
<li><a href="/guide/modulation/">転調のやり方</a></li>
<li><a href="/tools/transpose/">移調ツール</a></li>
</ul>

${toolCta('キーが分かったら、そのキーのコード進行づくりから伴奏・ドラム・ベースの打ち込み、MIDI書き出しまでツール本体でまとめてできます。')}
`,
  },
};
