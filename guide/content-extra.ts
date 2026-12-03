// ============================================================================
// guide/content-extra.ts
// 作曲ガイドの追加記事（理論の発展・メロディ・打ち込み・ジャンル別）。
// 有名進行の記事は guide/content.ts。キー別の表は guide/theory.ts で機械的に綴る。
// ============================================================================

import { drumGrid, keyTable, note, progressionStrip, relatedTool, toolCta, type GuidePage } from './render';
import type { ProgressionStep } from './theory';

const PUBLISHED = '2026-12-01';

// 各ダイアトニックコード（IIm・IIIm・IV・V・VIm）へ向かうセカンダリードミナント
const SECONDARY_DOMINANTS: ProgressionStep[] = [
  { degree: 5, quality: 'dom7' }, // VI7 → IIm
  { degree: 6, quality: 'dom7' }, // VII7 → IIIm
  { degree: 0, quality: 'dom7' }, // I7 → IV
  { degree: 1, quality: 'dom7' }, // II7 → V
  { degree: 2, quality: 'dom7' }, // III7 → VIm
];

const OUDOU_WITH_III7: ProgressionStep[] = [
  { degree: 3, quality: 'maj7' },
  { degree: 4, quality: 'dom7' },
  { degree: 2, quality: 'dom7' },
  { degree: 5, quality: 'min' },
];

const DOPPEL: ProgressionStep[] = [
  { degree: 0, quality: 'maj' },
  { degree: 1, quality: 'dom7' },
  { degree: 4, quality: 'dom7' },
  { degree: 0, quality: 'maj' },
];

export const secondaryDominantPage: GuidePage = {
  path: 'guide/secondary-dominant/',
  title: 'セカンダリードミナントとは？コード進行を一気にドラマチックにする方法',
  description:
    'セカンダリードミナント（V7/VImなど）の仕組みを、DTM初心者向けに解説。どのコードの前に置けばいいかの早見表（全12キー）、王道進行・丸サ進行での使われ方、メロディの注意点を紹介します。',
  summary: '「次のコードへ強く引っ張る」7thコードの作り方。早見表（全12キー）と使いどころ。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">コード進行が単調に感じるとき、一番手軽に「ドラマチックさ」を足せるのが<strong>セカンダリードミナント</strong>です。丸サ進行のおしゃれさや、J-POPのサビ前の盛り上がりにも、この仕組みが使われています。</p>
${note('<p>この記事は、<a href="/guide/degree/">度数（ディグリー）表記</a>と「トニック・サブドミナント・ドミナント」の考え方を前提にしています。</p>')}

<h2>まずは「ドミナント」のおさらい</h2>
<p>キーCの V7（G7: ソ・シ・レ・ファ）は、I（C）へ戻りたくなる強い引力を持っています。理由は2つです。</p>
<ul>
<li><strong>シ→ド</strong>：シは主音ドの半音下にあり、ドへ上がりたくなる（導音）</li>
<li><strong>シとファ</strong>：この2音は不安定な響き（トライトーン）で、ド・ミへ動くと落ち着く</li>
</ul>
<p>この「V7→I」の強い流れを、<strong>I 以外のコードに向けて使う</strong>のがセカンダリードミナントです。</p>

<h2>セカンダリードミナントとは</h2>
<p>キーの中のあるコードを「一時的な主役（I）」と見立てて、その V7 を直前に置くテクニックです。たとえば、キーCの Am（VIm）を主役と見立てると、Am にとっての V7 は E7 になります。これを <code>V7/VIm</code>（ファイブ・オブ・シックス）と書きます。</p>
<p>キーCで使える5つのセカンダリードミナントは、次のとおりです。</p>
<div class="table-wrap"><table>
<caption>キーCのセカンダリードミナント</caption>
<thead><tr><th scope="col">行き先のコード</th><td>Dm（IIm）</td><td>Em（IIIm）</td><td>F（IV）</td><td>G（V）</td><td>Am（VIm）</td></tr></thead>
<tbody>
<tr><th scope="row">直前に置く7th</th><td>A7（VI7）</td><td>B7（VII7）</td><td>C7（I7）</td><td>D7（II7）</td><td>E7（III7）</td></tr>
<tr><th scope="row">キーの外の音</th><td>C♯</td><td>D♯・F♯</td><td>B♭</td><td>F♯</td><td>G♯</td></tr>
</tbody></table></div>
<p>どれも、キーCの音階にない音を含んでいます（B7 だけは D♯ と F♯ の2つ）。特に、行き先のコードのルートの半音下にある音（例: E7 の G♯ → Am の A）が<strong>半音で上がって解決する</strong>ので、強い引っ張りが生まれます。</p>
${note('<p>VIIdim（Bdim）は不安定なコードで「主役」になれないため、通常はセカンダリードミナントの行き先にしません。</p>')}

<h2>全12キーの早見表</h2>
<p>列の見出しは度数表記です。<code>VI7</code> は IIm へ、<code>VII7</code> は IIIm へ、<code>I7</code> は IV へ、<code>II7</code> は V へ、<code>III7</code> は VIm へ向かいます。</p>
${keyTable(SECONDARY_DOMINANTS, 'キー別のセカンダリードミナント（左から IIm・IIIm・IV・V・VIm 行き）')}

<h2>実際の使われ方</h2>
<h3>王道進行の IIIm を III7 に</h3>
<p><a href="/guide/oudou/">王道進行</a>の3つ目を III7 に変えると、次の VIm へ強く引っ張られる、よりエモーショナルな響きになります。</p>
${progressionStrip(OUDOU_WITH_III7)}

<h3>丸サ進行</h3>
<p><a href="/guide/marusa/">丸サ進行</a>の III7 と I7 は、どちらもセカンダリードミナントです。III7 は VIm7 へ、I7 は次の周回の IVM7 へ向かっていて、ずっと前へ流れ続ける独特の浮遊感を作っています。</p>

<h3>II7→V7→I（ドッペルドミナント）</h3>
<p>V の前に置く II7（V7/V）は、特に<strong>ドッペルドミナント</strong>と呼ばれます。曲の終わりやサビ前で「ここから解決するぞ」という予告感を強く出せます。</p>
${progressionStrip(DOPPEL)}
${relatedTool({
  href: '/tools/key-finder/',
  params: { chords: 'C D7 G7 C' },
  name: 'キー判定ツール',
  text: 'コード進行を入力すると、キーの外のコードを「セカンダリードミナント（V行き）」のように見分けて表示します。この <code>C→D7→G7→C</code> も、そのまま判定できます。',
})}

<h2>DTMで使うときのコツ</h2>
<ul>
<li><strong>行き先の直前のコードを差し替える</strong>：「Am の前にあるコードを E7 にする」のように、置き換えから試すのが簡単です。</li>
<li><strong>メロディのぶつかりに注意</strong>：E7 の上でメロディが G を伸ばしていると、コードの G♯ とぶつかります。G♯ にするか、別の音を選びましょう。</li>
<li><strong>使いすぎない</strong>：毎小節に入れると落ち着きがなくなります。サビ前や、4小節の最後など「ここぞ」という場所に絞ると効果的です。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」の冒険度スライダーを上げると、セカンダリードミナントや借用和音を交えた進行が自動で生成されます。生成されたコードを聴き比べて、響きの違いを確かめてみてください。')}
`,
};

export const melodyNotesPage: GuidePage = {
  path: 'guide/melody-notes/',
  title: 'メロディの音の選び方｜コードトーン・テンション・アボイドノートの違い',
  description:
    'メロディがコードと合わない原因と、音の選び方を解説。コードトーン・テンション・アボイドノートの違いと、キーCの主要コードでの一覧表、強拍・弱拍での使い分けを紹介します。',
  summary: 'メロディが「なんか変」になる原因と、コードに合う音の選び方。キーCの一覧表つき。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">「メロディを打ち込んだけど、なんだか伴奏と合っていない気がする」。そんなときは、コードに対する<strong>メロディの音の役割</strong>を知ると、原因がすぐに分かるようになります。</p>

<h2>メロディの音は3種類に分けられる</h2>
<ul>
<li><strong>コードトーン</strong>：コードを構成している音そのもの。どこで鳴らしても安定して馴染みます。</li>
<li><strong>テンション</strong>：コードには含まれないが、重ねると色彩や「おしゃれさ」を足せる音（9th・11th・13th）。</li>
<li><strong>アボイドノート</strong>：コードの音とぶつかりやすく、長く伸ばすと濁って聞こえる音。「avoid＝避ける」が名前の由来です。</li>
</ul>
<p>キーの音階（キーCならドレミファソラシ）の音だけを使っていても、<strong>どのコードの上で鳴らすか</strong>によって、この3つの役割が入れ替わります。</p>

<h2>アボイドノートが濁る理由</h2>
<p>アボイドノートの多くは、<strong>コードトーンの半音上</strong>にある音です。たとえば C（ド・ミ・ソ）の上で F（ファ）を伸ばすと、ミとファが半音でぶつかり、さらに「C のコードなのに F の響き」が混ざって、コードの性格がぼやけてしまいます。</p>

<h2>キーCの主要コードでの一覧</h2>
<div class="table-wrap"><table>
<caption>キーCの音階の音だけを使った場合の分類</caption>
<thead><tr><th scope="col">コード</th><th scope="col">コードトーン</th><th scope="col">テンション</th><th scope="col">アボイドノート</th></tr></thead>
<tbody>
<tr><th scope="row">CM7（I）</th><td>C・E・G・B</td><td>D（9th）・A（13th）</td><td>F</td></tr>
<tr><th scope="row">Dm7（IIm）</th><td>D・F・A・C</td><td>E（9th）・G（11th）</td><td>B※</td></tr>
<tr><th scope="row">Em7（IIIm）</th><td>E・G・B・D</td><td>A（11th）</td><td>F・C</td></tr>
<tr><th scope="row">FM7（IV）</th><td>F・A・C・E</td><td>G（9th）・B（♯11th）・D（13th）</td><td>なし</td></tr>
<tr><th scope="row">G7（V）</th><td>G・B・D・F</td><td>A（9th）・E（13th）</td><td>C</td></tr>
<tr><th scope="row">Am7（VIm）</th><td>A・C・E・G</td><td>B（9th）・D（11th）</td><td>F</td></tr>
</tbody></table></div>
${note('<p>※ Dm7 の B は、理論書や流派によってテンション（13th）とする場合と、アボイドノートとする場合があります。B は F とトライトーンを作り、G7 のような響きに寄ってしまうためです。迷ったら、実際に鳴らして判断しましょう。</p>')}
${relatedTool({
  href: '/tools/scale-chart/',
  params: { root: '0', scale: 'major' },
  name: 'スケール・コード早見表',
  text: 'キーC以外のスケールの音と、ダイアトニックコード（セブンス付き）を鍵盤図つきで確認できます。',
})}

<h2>強拍と弱拍で使い分ける</h2>
<p>アボイドノートは「絶対に使ってはいけない音」ではありません。問題になるのは、<strong>強拍（1拍目・3拍目など）で長く伸ばしたとき</strong>です。</p>
<ul>
<li><strong>強拍・長い音</strong>：コードトーンを中心に選ぶと安定します。テンションを置くと、おしゃれな響きになります。</li>
<li><strong>弱拍・短い音</strong>：経過音（音階を順に通り過ぎる音）としてなら、アボイドノートも自然に使えます。</li>
<li><strong>どうしても使いたいとき</strong>：アボイドノートから隣のコードトーンへすぐ動かす（例: C の上で F → E）と、「解決」として気持ちよく聞こえます。</li>
</ul>

<h2>DTMでの実践</h2>
<p>まずはメロディの<strong>小節の頭の音</strong>だけをチェックし、コードトーンになっているか確認するのがおすすめです。それだけで、「なんか変」の大半は解消します。テンポの速い曲ほど、間の音は多少ぶつかっても気になりにくくなります。</p>
<p>セカンダリードミナントなど、キーの外の音を含むコードの上では、表の分類がそのまま使えない点にも注意しましょう（<a href="/guide/secondary-dominant/">セカンダリードミナントの解説</a>を参照）。</p>

${toolCta('「DTM作曲支援ラボ」のピアノロールでは、コードに対する当たり音（コードトーン・テンション・アボイド）を色分けで表示します。理論を覚えていなくても、色を見ながら音を選べます。')}
`,
};

export const drumPatternsPage: GuidePage = {
  path: 'guide/drum-patterns/',
  title: 'ドラムの打ち込み入門｜8ビート・四つ打ち・ハーフタイム・フィルインの基本パターン',
  description:
    'DTMでのドラム打ち込みの基本を初心者向けに解説。8ビート・四つ打ち・ハーフタイムの基本パターンを図で紹介し、フィルインの入れ方、ベロシティで人間らしくするコツ、GM規格のドラムの音の割り当ても説明します。',
  summary: '8ビート・四つ打ち・ハーフタイムの基本パターンを図で。フィルインと人間らしさのコツ。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'production',
  body: `
<p class="lead">ドラムは、曲のノリとジャンル感をほぼ決めてしまうパートです。ここでは、ポップス・ロック・EDMでよく使われる<strong>3つの基本パターン</strong>を、打ち込む位置が分かる図で紹介します。</p>
<p>図は4/4拍子の1小節を、8分音符ごと（1・&・2・&…）に区切ったものです。●が打つ位置、○はオープンハイハットです。</p>

<h2>8ビート：ポップス・ロックの基本</h2>
<p>ハイハットを8分音符で刻み、キック（バスドラム）を1・3拍目、スネアを2・4拍目に置く、もっとも基本的なパターンです。</p>
${drumGrid('8ビートの基本形', [
  { name: 'ハイハット', hits: 'xxxxxxxx' },
  { name: 'スネア', hits: '..x...x.' },
  { name: 'キック', hits: 'x...x...' },
])}
<p>キックを3拍目の裏（3の&）にも足すと、ぐっとロックらしい推進力が出ます。</p>
${drumGrid('8ビート（キックを足した形）', [
  { name: 'ハイハット', hits: 'xxxxxxxx' },
  { name: 'スネア', hits: '..x...x.' },
  { name: 'キック', hits: 'x...xx..' },
])}

<h2>四つ打ち：ダンスミュージックの基本</h2>
<p>キックを<strong>毎拍</strong>（1・2・3・4拍目）に置くパターンです。ハウスやEDM、アイドルソングなどで定番です。裏拍にオープンハイハットを置くと、「ツッ・タッ・ツッ・タッ」という跳ねたノリになります。</p>
${drumGrid('四つ打ちの基本形', [
  { name: 'ハイハット', hits: '.o.o.o.o' },
  { name: 'スネア／クラップ', hits: '..x...x.' },
  { name: 'キック', hits: 'x.x.x.x.' },
])}

<h2>ハーフタイム：ゆったり重く聞かせる</h2>
<p>スネアを<strong>3拍目だけ</strong>に置くパターンです。テンポはそのままでも、半分の速さのようなどっしりした印象になります。BPMの速いフューチャーベースや、ヒップホップ系のトラックでよく使われます。</p>
${drumGrid('ハーフタイムの基本形', [
  { name: 'ハイハット', hits: 'xxxxxxxx' },
  { name: 'スネア', hits: '....x...' },
  { name: 'キック', hits: 'x......x' },
])}

<h2>フィルイン：区切りを知らせる</h2>
<p>フィルインは、セクションの変わり目（AメロからBメロ、サビの直前など）の<strong>直前の小節</strong>に入れる「おかず」です。</p>
<ul>
<li>小節の後半（3・4拍目）だけをスネアやタムの連打に置き換えると、簡単にそれらしくなります。</li>
<li>音の高いタムから低いタムへ順に叩くと、「ドコドコ…」と下っていく定番の流れになります。</li>
<li>フィルインのあとの小節の1拍目に、<strong>クラッシュシンバル</strong>とキックを同時に入れると、新しいセクションの始まりがはっきりします。</li>
</ul>

<h2>人間らしく聞かせるコツ</h2>
<ul>
<li><strong>ベロシティに強弱をつける</strong>：ハイハットを「強・弱・強・弱」にするだけで、機械的な感じが大きく減ります。</li>
<li><strong>ゴーストノート</strong>：スネアの合間に、ごく弱い音を細かく入れると、グルーヴが生まれます。</li>
<li><strong>ハイハットとシンバルは同時に鳴らさない</strong>：実際のドラマーは手が2本なので、クラッシュを叩く瞬間はハイハットを抜くと自然です。</li>
</ul>

${relatedTool({
  href: '/tools/delay-calc/',
  name: 'ディレイタイム計算',
  text: '曲のBPMから、8分・16分などの音符の長さ（ms）を計算できます。スネアに掛けるディレイやリバーブの長さを、テンポに合わせたいときに使えます。',
})}

<h2>DAWでのドラムの音の割り当て</h2>
<p>多くのドラム音源は、GM（General MIDI）という規格に沿って、鍵盤ごとに音が割り当てられています。</p>
<div class="table-wrap"><table>
<caption>GM規格の主なドラムの割り当て</caption>
<thead><tr><th scope="col">音</th><th scope="col">MIDIノート番号</th></tr></thead>
<tbody>
<tr><th scope="row">キック</th><td>36</td></tr>
<tr><th scope="row">スネア</th><td>38</td></tr>
<tr><th scope="row">クラップ</th><td>39</td></tr>
<tr><th scope="row">クローズドハイハット</th><td>42</td></tr>
<tr><th scope="row">オープンハイハット</th><td>46</td></tr>
<tr><th scope="row">クラッシュシンバル</th><td>49</td></tr>
</tbody></table></div>
${note('<p>ノート番号36は、DAWによって「C1」「C2」「C3」などと表示が変わります（オクターブの数え方がメーカーごとに違うため）。音名ではなく番号で確認すると確実です。</p>')}

${toolCta('「DTM作曲支援ラボ」では、8ビート・四つ打ち・ハーフタイムのドラムパターンを、フィルイン付きで自動生成し、MIDIファイルとして書き出せます。')}
`,
};

export const basslinePage: GuidePage = {
  path: 'guide/bassline/',
  title: 'ベースラインの作り方｜ルート弾きから動くベースまで5ステップで解説',
  description:
    'DTM初心者向けにベースラインの作り方を解説。ルート音の白玉から、8分刻み、オクターブ、5度、経過音（アプローチノート）、転回形を使った下降ラインまで、段階的に動きを付ける方法と、低音がこもらないための注意点を紹介します。',
  summary: 'ルート弾きから少しずつ動きを足していく5ステップ。低音がこもらないための注意点も。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'production',
  body: `
<p class="lead">ベースは、コードの土台とリズムの両方を支えるパートです。いきなり複雑なフレーズを考える必要はありません。<strong>ルート音から始めて、少しずつ動きを足していく</strong>のが、失敗しないベースラインの作り方です。</p>
<p>この記事では、<a href="/guide/oudou/">王道進行</a>（キーCで <code>FM7→G7→Em7→Am</code>）を例に進めます。</p>

<h2>ステップ1：ルート音を白玉で</h2>
<p>まずは、各コードの<strong>ルート音（コード名のアルファベットの音）</strong>を、1小節まるごと伸ばします。F→G→E→A です。これだけで、コードの響きがぐっと安定します。バラードのイントロなど、静かな場面ではこれで完成でもかまいません。</p>

<h2>ステップ2：8分音符で刻む</h2>
<p>同じルート音を8分音符で刻むと、一気にポップス・ロックらしい推進力が出ます。ドラムのキックと同じタイミングの音だけ少し強く（ベロシティを上げて）打ち込むと、リズムがまとまります。</p>

<h2>ステップ3：オクターブと5度を混ぜる</h2>
<ul>
<li><strong>オクターブ</strong>：ルート音と1オクターブ上を交互に弾くと、ダンスミュージックらしい跳ねたノリになります（例: F・高いF・F・高いF）。</li>
<li><strong>5度</strong>：ルート音の5度上（F なら C、G なら D）は、どのコードともぶつかりにくい便利な音です。ルート→5度→ルート…と動かすと、カントリーやロックンロール風の動きになります。</li>
</ul>
${relatedTool({
  href: '/tools/scale-chart/',
  params: { root: '0', scale: 'major' },
  name: 'スケール・コード早見表',
  text: 'キーごとのスケールの音とダイアトニックコードを一覧できます。ほかのキーで、ルート・5度や経過音に使える音を確かめるときに便利です。',
})}

<h2>ステップ4：次のコードへ「近づく」音を入れる</h2>
<p>小節の最後の音を、<strong>次のコードのルート音の隣の音</strong>にすると、なめらかに次のコードへつながります。これをアプローチノート（経過音）と呼びます。</p>
<ul>
<li>F（FM7）の小節の最後を F♯ にして、次の G へ半音で上がる</li>
<li>G（G7）の小節の最後を F にして、次の E へ下がる</li>
</ul>
<p>半音で近づくとジャジーに、音階の音で近づくと自然な印象になります。</p>

<h2>ステップ5：転回形で下降ラインを作る</h2>
<p>コードのルート以外の音をベースにする（転回形）と、ベースが階段のように動くラインを作れます。代表例が<a href="/guide/canon/">カノン進行</a>の、ド→シ→ラ→ソ…と下がっていくベースです。サビ前やエンディングで使うと、ドラマチックな流れになります。</p>

<h2>低音がこもらないための注意点</h2>
<ul>
<li><strong>コード伴奏の低い音とぶつけない</strong>：ピアノの左手やパッドがベースと同じ低い音域で鳴っていると、音がにごってこもります。伴奏は少し高めに配置し、低音はベースに任せましょう。</li>
<li><strong>キックとの住み分け</strong>：EDMでは、キックが鳴った瞬間だけベースの音量を下げる「サイドチェイン」という手法がよく使われます。</li>
<li><strong>音域の目安</strong>：4弦のエレキベースの一番低い音は E（約41Hz）です。この付近の低音は、スマホやノートPCの小さなスピーカーではほとんど再生されません。倍音（上のほうの成分）が出る音色を選び、イヤホンやヘッドホンでも聴き比べて確認しましょう。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」では、コード進行に合わせた動くベースラインを自動生成できます。「バランス診断」タブでは、伴奏とベースの低音域のぶつかりも自動でチェックできます。')}
`,
};

const KFB_EXAMPLE: ProgressionStep[] = [
  { degree: 3, quality: 'maj7' },
  { degree: 2, quality: 'dom7' },
  { degree: 5, quality: 'min7' },
  { degree: 0, quality: 'dom7' },
];

export const kawaiiFutureBassPage: GuidePage = {
  path: 'guide/kawaii-future-bass/',
  title: 'Kawaii Future Bassの作り方｜コード進行・音作り・曲構成の基本',
  description:
    'キラキラでかわいいEDM「Kawaii Future Bass」の作り方を、DTM初心者向けに解説。よく使われるコード進行（丸サ進行など）、うねるシンセコードやボーカルチョップの音作り、ハーフタイムのリズム、Build-upとDropの曲構成を紹介します。',
  summary: 'キラキラ系EDMの作り方。コード進行、うねるシンセ、ボーカルチョップ、曲構成の基本。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'production',
  body: `
<p class="lead"><strong>Kawaii Future Bass</strong>は、キラキラした明るいシンセと、細かく刻んだかわいい声ネタが特徴のEDMのジャンルです。フューチャーベースというジャンルの中でも、特にポップで甘い雰囲気のものを指して使われます。</p>

<h2>Kawaii Future Bassの特徴</h2>
<ul>
<li><strong>うねるシンセコード</strong>：分厚いシンセの和音が「ワウワウ」と波打つように鳴る、フューチャーベースを象徴する音。</li>
<li><strong>ボーカルチョップ</strong>：声の素材を細かく切り刻んで、音程を付けてメロディのように並べたもの。</li>
<li><strong>キラキラした高音</strong>：ベルやグロッケン、ゲーム機のようなピコピコした音色で、かわいらしさを足します。</li>
<li><strong>ハーフタイムのリズム</strong>：BPMは速めに設定しつつ、スネアを3拍目に置く<a href="/guide/drum-patterns/">ハーフタイム</a>で、ゆったり大きなノリにすることが多いです。</li>
</ul>

<h2>コード進行：セブンスと「おしゃれ進行」</h2>
<p>Kawaii Future Bassでは、三和音より<strong>M7・m7・7・add9</strong>など、音を重ねたコードがよく使われます。音が多いほど、シンセで鳴らしたときにキラキラと広がる響きになります。</p>
<p>特に相性が良いのが<a href="/guide/marusa/">丸サ進行</a>です。<a href="/guide/secondary-dominant/">セカンダリードミナント</a>による、どこにも落ち着かない浮遊感が、甘く切ない雰囲気にぴったり合います。</p>
${progressionStrip(KFB_EXAMPLE)}
<p>キーの外の音が気になる場合は、III7 を IIIm7 に、I7 を I に変えた「IVM7→IIIm7→VIm7→I」にすると、キーの音だけでおだやかな響きになります。</p>

<h2>音作りのポイント</h2>
<h3>うねるシンセコード</h3>
<p>ノコギリ波を何枚も重ねた分厚いシンセ（スーパーソウ系）で和音を鳴らし、<strong>音量やフィルターを周期的に動かして</strong>うねりを作ります。DAWでは、ボリュームを細かく上下させるオートメーションや、LFO（自動で値を揺らす機能）、サイドチェインのダッキングなどで作れます。コードは高めの音域で、広く開いた配置（ボイシング）にすると華やかになります。</p>

<h3>ボーカルチョップ</h3>
<p>短い声の素材（「アッ」「ウー」など）をサンプラーに読み込み、鍵盤で音程を付けてメロディを弾きます。ピッチを上げると、かわいらしい声になります。サビ（Drop）のメインメロディを、歌の代わりにボーカルチョップで担当させるのが定番です。</p>

<h3>キラキラ系の音色</h3>
<p>ベル、グロッケン、短く切れるプラック系のシンセを、コードの上に高い音域で重ねます。リバーブを深めにかけると、空間がきらめくような印象になります。</p>
${relatedTool({
  href: '/tools/delay-calc/',
  name: 'ディレイタイム計算',
  text: 'BPMから、付点8分などのディレイタイムやリバーブの長さの目安を計算できます。テンポに合ったディレイ・リバーブで、キラキラ感を広げましょう。',
})}

<h2>曲構成：Build-upとDrop</h2>
<p>EDMは、歌ものの「Aメロ・Bメロ・サビ」とは少し違う構成で作られることが多いです。</p>
<ul>
<li><strong>Intro</strong>：音数を絞って始める。</li>
<li><strong>Verse</strong>：コードとリズムを控えめに鳴らし、雰囲気を作る。</li>
<li><strong>Build-up</strong>：スネアの連打をだんだん細かくし、ホワイトノイズの上昇音（ライザー）やフィルターを開いていく動きで、緊張感を高める。</li>
<li><strong>Drop</strong>：うねるシンセコードとボーカルチョップが一気に鳴る、曲の一番の聴かせどころ。歌もののサビにあたります。</li>
</ul>
<p>Drop の直前に、一瞬だけ音を止める「ブレイク」を入れると、Drop の迫力が何倍にも感じられます。</p>

${toolCta('「DTM作曲支援ラボ」では、雰囲気タグ「Kawaii Future Bass」を選ぶだけでコード進行と伴奏を生成できます。「1曲まるごと構成」には、Verse・Build-up・Dropを組み合わせたKawaii Future Bassのプリセットもあります。', { mood: 'kawaii_future_bass', label: 'Kawaii Future Bassの雰囲気' })}
`,
};

export const EXTRA_ARTICLES: GuidePage[] = [
  secondaryDominantPage,
  melodyNotesPage,
  drumPatternsPage,
  basslinePage,
  kawaiiFutureBassPage,
];
