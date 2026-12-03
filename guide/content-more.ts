// ============================================================================
// guide/content-more.ts
// 作曲ガイドの追加記事（第3弾）: コード進行の作り方・借用和音・分数コード・転調・
// Lo-Fi／シティポップのコード進行。キー別の表は guide/theory.ts で機械的に綴る。
// ============================================================================

import { keyTable, note, progressionStrip, relatedTool, toolCta, type GuidePage } from './render';
import type { ProgressionStep } from './theory';

const PUBLISHED = '2026-12-02';

const step = (degree: number, quality: ProgressionStep['quality'], alter?: number): ProgressionStep => ({
  degree,
  quality,
  ...(alter ? { alter } : {}),
});

// ---------------------------------------------------------------------------

export const progressionBasicsPage: GuidePage = {
  path: 'guide/chord-progression-basics/',
  title: 'コード進行の作り方｜初心者でも迷わない5つの手順',
  description:
    'コード進行を自分で作るための基本手順を、DTM初心者向けに解説。キーの決め方、ダイアトニックコードの選び方、トニック・サブドミナント・ドミナントの並べ方、代理コードでの置き換え、セブンスで色を付ける方法まで紹介します。',
  summary: 'キー決め→3つの役割で並べる→置き換え→セブンス。ゼロからコード進行を作る手順。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">有名な進行をなぞるだけでなく、<strong>自分でコード進行を組み立てられる</strong>ようになると、作曲の自由度が一気に上がります。ここでは、理論を最小限に絞った5つの手順を紹介します。</p>
${note('<p>度数（I・IV・V など）の読み方は<a href="/guide/degree/">度数（ディグリー）表記の読み方</a>で解説しています。</p>')}

<h2>手順1：キーを決める</h2>
<p>最初は、黒鍵を使わない<strong>キーC（ハ長調）</strong>がおすすめです。ダイアトニックコードが <code>C・Dm・Em・F・G・Am・Bdim</code> とシンプルで、打ち込みもしやすいからです。歌ものなら、完成後にメロディが歌いやすい高さへ移調すれば問題ありません。</p>

<h2>手順2：3つの役割で並べる</h2>
<p>コードには、<strong>トニック（安定）・サブドミナント（広がり）・ドミナント（緊張）</strong>の3つの役割があります。この役割を「安定→広がり→緊張→安定」の順に並べるのが、もっとも基本の形です。</p>
${progressionStrip([step(0, 'maj'), step(3, 'maj'), step(4, 'maj'), step(0, 'maj')])}
<p>キーCなら <code>C→F→G→C</code> です。たった4つのコードですが、これだけで「始まって、動いて、盛り上がって、終わる」という流れができます。</p>

<h2>手順3：同じ役割のコードに置き換える</h2>
<p>同じ役割のコード同士は、入れ替えても流れが崩れにくい性質があります（<strong>代理コード</strong>）。</p>
<ul>
<li>トニック：I ⇔ VIm ⇔ IIIm</li>
<li>サブドミナント：IV ⇔ IIm</li>
</ul>
<p>手順2の進行の I を VIm に、IV を IIm に置き換えると、少し切ない雰囲気の進行に変わります。</p>
${progressionStrip([step(5, 'min'), step(1, 'min'), step(4, 'maj'), step(0, 'maj')])}

<h2>手順4：始まりのコードで雰囲気を選ぶ</h2>
<p>最初のコードは、曲の第一印象を決めます。</p>
<ul>
<li><strong>I から始める</strong>：明るく、まっすぐな印象（例: <code>I→V→VIm→IV</code>）</li>
<li><strong>IV から始める</strong>：前へ動き出すような、浮遊感のある印象（例: <a href="/guide/oudou/">王道進行</a>）</li>
<li><strong>VIm から始める</strong>：哀愁のある印象（例: <a href="/guide/komuro/">小室進行</a>）</li>
</ul>

<h2>手順5：セブンスで色を付ける</h2>
<p>骨組みができたら、コードに7th（セブンス）を足して響きを豊かにします。ダイアトニックコードに7thを足すと、キーCでは <code>CM7・Dm7・Em7・FM7・G7・Am7・Bm7(♭5)</code> になります。</p>
${progressionStrip([step(0, 'maj7'), step(5, 'min7'), step(1, 'min7'), step(4, 'dom7')])}
<p>この <code>IM7→VIm7→IIm7→V7</code> は、ジャズやポップスで定番の「イチ・ロク・ニー・ゴー」と呼ばれる形です。V7 で終わるので、最初の IM7 に自然に戻ってループできます。</p>
${relatedTool({
  href: '/tools/key-finder/',
  params: { chords: 'CM7 Am7 Dm7 G7' },
  name: 'キー判定ツール',
  text: '作った進行を入力すると、キーと各コードの度数・役割を表示します。狙いどおりの流れになっているかの確認に使えます。',
})}

<h2>迷ったときのチェックポイント</h2>
<ul>
<li><strong>ループさせたいなら V か VIm で終える</strong>：I で終えると「終わった」感じが強くなります。</li>
<li><strong>ベースの動きを聴く</strong>：ルート音が大きく跳ねすぎていないか、聴いて確かめましょう。</li>
<li><strong>さらに変化がほしいとき</strong>：<a href="/guide/secondary-dominant/">セカンダリードミナント</a>や<a href="/guide/borrowed-chords/">借用和音</a>を1か所だけ入れてみると、ぐっと印象が変わります。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」では、雰囲気を選ぶだけでコード進行を自動生成できます。気に入らない小節だけ作り直したり、鍵アイコンで固定したりしながら、自分の手で組み立てる練習にも使えます。')}
`,
};

// ---------------------------------------------------------------------------

const BORROWED: ProgressionStep[] = [step(3, 'min'), step(2, 'maj', -1), step(5, 'maj', -1), step(6, 'maj', -1), step(1, 'm7b5')];

export const borrowedChordsPage: GuidePage = {
  path: 'guide/borrowed-chords/',
  title: '借用和音とは？サブドミナントマイナー（IVm）など切なさを足すコードの使い方',
  description:
    '同主調（同じ主音の短調）からコードを借りる「借用和音」を解説。サブドミナントマイナー（IVm）の切ない響き、♭VI→♭VII→Iの壮大な進行、全12キーの借用和音の早見表、DTMでの使い方を紹介します。',
  summary: '短調からコードを借りて、切なさや壮大さを足すテクニック。IVm・♭VI・♭VII の早見表つき。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">明るい長調の曲に、ふと切なさや懐かしさを混ぜたいときに使えるのが<strong>借用和音</strong>です。J-POPのバラードからアニメ・ゲーム音楽まで、幅広く使われています。</p>

<h2>借用和音とは</h2>
<p>借用和音は、<strong>同じ主音の短調（同主調）</strong>からコードを借りてくるテクニックです。キーC（ハ長調）なら、Cマイナー（ハ短調）のコードを一時的に使います。</p>
<p>ハ短調には E♭・A♭・B♭ という音が含まれるので、借りてきたコードは長調の中で「影」のような響きになります。モーダルインターチェンジとも呼ばれます。</p>

<h2>よく使われる借用和音</h2>
<div class="table-wrap"><table>
<caption>キーCでよく使われる借用和音</caption>
<thead><tr><th scope="col">度数</th><th scope="col">キーC</th><th scope="col">響きの特徴</th></tr></thead>
<tbody>
<tr><th scope="row">IVm</th><td>Fm</td><td>切ない、懐かしい（サブドミナントマイナー）</td></tr>
<tr><th scope="row">♭III</th><td>E♭</td><td>意外性のある、明るい陰り</td></tr>
<tr><th scope="row">♭VI</th><td>A♭</td><td>壮大、ドラマチック</td></tr>
<tr><th scope="row">♭VII</th><td>B♭</td><td>ロックっぽい力強さ、開放感</td></tr>
<tr><th scope="row">IIm7(♭5)</th><td>Dm7(♭5)</td><td>大人っぽい切なさ（V7 の前に置くことが多い）</td></tr>
</tbody></table></div>

<h2>サブドミナントマイナー（IVm）</h2>
<p>借用和音の中で、もっともよく使われるのが <strong>IVm</strong>（キーCなら Fm）です。<strong>IV→IVm→I</strong> と進むと、胸がきゅっとなるような切なさが生まれます。</p>
${progressionStrip([step(3, 'maj'), step(3, 'min'), step(0, 'maj')])}
<p>秘密は、内側の音の動きです。F（ファ・<strong>ラ</strong>・ド）→ Fm（ファ・<strong>ラ♭</strong>・ド）→ C（ド・ミ・<strong>ソ</strong>）と、ラ→ラ♭→ソ が半音ずつ下がっていきます。この下降が、ため息のような響きを作ります。サビの終わりや、曲のエンディングで特に効果的です。</p>
${relatedTool({
  href: '/tools/key-finder/',
  params: { chords: 'C F Fm C' },
  name: 'キー判定ツール',
  text: 'コード進行を入力すると、Fm のようなキーの外のコードを「借用和音（サブドミナントマイナー）」と見分けて表示します。',
})}

<h2>♭VI→♭VII→I：壮大に盛り上げる</h2>
<p>♭VI（A♭）から ♭VII（B♭）を経て I（C）へ、ルートが全音ずつ上がっていく進行です。ゲーム音楽やアニメのクライマックスで聴くような、<strong>壮大で勝利感のある</strong>響きになります。</p>
${progressionStrip([step(5, 'maj', -1), step(6, 'maj', -1), step(0, 'maj')])}

<h2>I→♭VII→IV→I：ロックらしい開放感</h2>
<p>♭VII（B♭）を使うと、ロックらしい力強さや開放感が出ます。V を使わずに I へ戻るので、「解決」よりも「突き抜ける」印象になります。</p>
${progressionStrip([step(0, 'maj'), step(6, 'maj', -1), step(3, 'maj'), step(0, 'maj')])}

<h2>全12キーの早見表</h2>
<p>キーによっては、読みやすさのために異名同音で表記しています（例: D♭キーの ♭VI は本来 B♭♭ ですが、A と表記）。</p>
${keyTable(BORROWED, 'キー別の借用和音（IVm・♭III・♭VI・♭VII・IIm7(♭5)）')}

<h2>DTMで使うときのコツ</h2>
<ul>
<li><strong>まずは IV の直後に IVm を足す</strong>：1小節を IV と IVm で半分ずつにするだけで、すぐに効果を確かめられます。</li>
<li><strong>メロディに注意</strong>：IVm（Fm）の上でメロディが「ラ」を伸ばすと、コードの「ラ♭」とぶつかります。メロディもラ♭にするか、ドやファを選びましょう。</li>
<li><strong>使う場所を絞る</strong>：借用和音は「ここぞ」という場面で使うほど印象に残ります。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」の冒険度スライダーを上げると、借用和音やセカンダリードミナントを交えた進行が自動で生成されます。')}
`,
};

// ---------------------------------------------------------------------------

export const slashChordsPage: GuidePage = {
  path: 'guide/slash-chords/',
  title: '分数コード・転回形とは？C/Eの読み方とベースラインを美しくする使い方',
  description:
    '「C/E」「F/G」のような分数コード（オンコード）の読み方と、転回形との関係を解説。なめらかな下降ベース、ペダルポイント、IV/V（F/G）のおしゃれなドミナントなど、DTMですぐ使える分数コードの使い方を紹介します。',
  summary: '「C/E」の読み方と、ベースラインをなめらかにする・おしゃれにする分数コードの使い方。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">コード譜でときどき見かける「C/E」や「F/G」。これは<strong>分数コード</strong>（オンコード）と呼ばれ、ベースラインをなめらかにしたり、おしゃれな響きを作ったりするのに欠かせない書き方です。</p>

<h2>分数コードの読み方</h2>
<p>分数コードは、<strong>「上のコード / 一番低い音（ベース）」</strong>を表します。</p>
<ul>
<li><code>C/E</code>：C のコード（ド・ミ・ソ）を鳴らし、ベースは E（ミ）。「シー・オン・イー」とも読みます。</li>
<li><code>F/G</code>：F のコード（ファ・ラ・ド）を鳴らし、ベースは G（ソ）。</li>
</ul>
<p>分数コードは大きく2種類に分けられます。</p>
<ul>
<li><strong>ベースがコードの構成音</strong>（例: C/E、C/G）：転回形と呼ばれる形です。</li>
<li><strong>ベースがコードの構成音ではない</strong>（例: F/G）：上のコードとベースが組み合わさって、別の響きになります。</li>
</ul>

<h2>転回形とは</h2>
<p>コードの一番低い音を、ルート以外の構成音にした形を<strong>転回形</strong>と呼びます。</p>
<div class="table-wrap"><table>
<caption>C のコードの基本形と転回形</caption>
<thead><tr><th scope="col">形</th><th scope="col">書き方</th><th scope="col">ベース音</th></tr></thead>
<tbody>
<tr><th scope="row">基本形</th><td>C</td><td>C（ルート）</td></tr>
<tr><th scope="row">第1転回形</th><td>C/E</td><td>E（3度の音）</td></tr>
<tr><th scope="row">第2転回形</th><td>C/G</td><td>G（5度の音）</td></tr>
</tbody></table></div>
<p>コードの響きの性格は変わらず、<strong>ベースの高さだけを変えられる</strong>のがポイントです。</p>

<h2>使い方1：ベースを階段のように動かす</h2>
<p>転回形を使うと、ルート音だけでは跳躍してしまうベースを、1音ずつなめらかにつなげられます。</p>
<div class="table-wrap"><table>
<caption>下降ベースの例（キーC）</caption>
<thead><tr><th scope="col">コード</th><td>C</td><td>G/B</td><td>Am</td><td>Am/G</td><td>F</td></tr></thead>
<tbody><tr><th scope="row">ベース音</th><td>C</td><td>B</td><td>A</td><td>G</td><td>F</td></tr></tbody></table></div>
<p><code>Am/G</code> は、Am に 7th の G を足した Am7 の、G をベースにした形です。この「ド→シ→ラ→ソ→ファ」と下がるベースは、バラードやサビ前で定番です。<a href="/guide/canon/">カノン進行</a>も同じ仕組みを使っています。</p>

<h2>使い方2：ベースを止めて緊張感を出す（ペダルポイント）</h2>
<p>上のコードだけを動かし、ベースを同じ音に留める方法を<strong>ペダルポイント</strong>と呼びます。</p>
<p>例：<code>C → F/C → G/C → C</code></p>
<p>ベースが C のまま動かないので、上のコードが変わるたびに、じわじわと緊張感が高まります。イントロやBメロ、サビ前の盛り上げに向いています。</p>

<h2>使い方3：IV/V（F/G）でおしゃれなドミナントに</h2>
<p><code>F/G</code>（IV/V）は、V（G）の代わりに使われる分数コードです。G をベースに F・A・C が乗ることで、G7 よりも柔らかく浮遊感のある響き（G9sus4 に近い響き）になります。</p>
<p>例：<code>Dm7 → F/G → C</code></p>
<p>シティポップやJ-POPのバラードで特によく使われ、「解決感はほしいけれど、強すぎるのは避けたい」場面にぴったりです。</p>

<h2>DTMでの打ち込み方</h2>
<ul>
<li><strong>ベースのトラックで指定する</strong>：コードのトラックはそのままにして、ベースのトラックで分数の下の音を弾けば、分数コードになります。</li>
<li><strong>コード伴奏の最低音にも注意</strong>：ピアノの左手がルートを弾いていると、ベースの音とぶつかることがあります。分数コードの場所では、伴奏の低い音を省くか合わせましょう。</li>
</ul>
${relatedTool({
  href: '/tools/transpose/',
  name: '移調ツール',
  text: '<code>G/B</code> や <code>F/G</code> のような分数コードも、ベース音ごと好きなキーに移調できます。',
})}

${toolCta('「DTM作曲支援ラボ」の冒険度スライダーを上げると、分数コードを交えた進行も自動で生成されます。ベースの動きの違いを、実際の音で聴き比べてみてください。')}
`,
};

// ---------------------------------------------------------------------------

export const modulationPage: GuidePage = {
  path: 'guide/modulation/',
  title: '転調のやり方｜ラスサビの半音上げから自然な転調の3つの方法',
  description:
    '曲の途中でキーを変える「転調」のやり方を、DTM初心者向けに解説。J-POPで定番のラスサビの半音上げ・全音上げ、新しいキーのV7を挟む方法、共通のコードを経由する方法と、転調するときのメロディの注意点を紹介します。',
  summary: 'ラスサビの半音上げなど、曲を盛り上げる転調の3つのやり方と注意点。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">最後のサビで、ふっと景色が明るくなるように盛り上がる。J-POPでおなじみのこの演出は、<strong>転調</strong>（曲の途中でキーを変えること）によるものです。</p>

<h2>ラスサビの「半音上げ」「全音上げ」</h2>
<p>もっともよく使われるのが、最後のサビだけキーを<strong>半音（または全音）上げる</strong>転調です。メロディもコードもまるごと高くなるので、同じサビでも気持ちが一段高揚して聞こえます。</p>
<ul>
<li>半音上げ：キーC → キーD♭（すべての音を1つ右の鍵盤へ）</li>
<li>全音上げ：キーC → キーD（すべての音を2つ右の鍵盤へ）</li>
</ul>
${relatedTool({
  href: '/tools/transpose/',
  name: '移調ツール',
  text: 'サビのコード譜を貼り付けて、半音上・全音上などに移調できます。転調先のコードを確かめるときに便利です。',
})}

<h2>転調のやり方1：そのまま切り替える</h2>
<p>前のセクションの最後でいったん音を止めたり、ドラムのフィルインを入れたりして、<strong>次の小節からいきなり新しいキーにする</strong>方法です。シンプルですが、勢いがあり、ラスサビの転調ではよく使われます。</p>

<h2>転調のやり方2：新しいキーの V7 を挟む</h2>
<p>転調先のキーの <strong>V7</strong> を、転調の直前に置く方法です。V7 は I へ強く引っ張る性質があるので、新しいキーへ自然に導けます。</p>
<p>例：キーC → キーD♭ に半音上げる場合、D♭ の V7 である <code>A♭7</code> を直前に置きます。</p>
<p><code>…→ G7 → A♭7 →（ここからキーD♭）D♭ → …</code></p>

<h2>転調のやり方3：共通のコードを経由する</h2>
<p>2つのキーの両方に含まれるコード（共通和音）を「乗り換え駅」にする方法です。たとえば Am は、キーCでは VIm、キーGでは IIm にあたります。</p>
<p>例：<code>C → Am → D7 → G</code>（Am で乗り換えて、キーGの V7 である D7 から G へ）</p>
<p>聴き手に気付かれないほど自然に転調できるので、Aメロ→Bメロなど、曲の途中の転調に向いています。</p>

<h2>覚えておきたいキーの関係</h2>
<ul>
<li><strong>平行調</strong>：同じ調号を使う長調と短調（キーC と Am）。行き来しても違和感がほとんどありません。</li>
<li><strong>同主調</strong>：同じ主音の長調と短調（キーC と Cm）。明るさが一気に反転します。コードを一時的に借りるだけなら<a href="/guide/borrowed-chords/">借用和音</a>になります。</li>
<li><strong>属調・下属調</strong>：5度上（キーG）・5度下（キーF）のキー。共通の音が多く、自然につながります。</li>
</ul>

<h2>DTMで転調するときの注意点</h2>
<ul>
<li><strong>メロディの音域を確認する</strong>：キーを上げると、メロディの最高音も上がります。歌もの（ボーカロイドを含む）では、出せる音域に収まっているか必ず確認しましょう。</li>
<li><strong>MIDIはまとめて移調できる</strong>：多くのDAWでは、ノートを範囲選択して半音単位で上下に移動できます。ドラムのトラックまで移調しないよう注意しましょう。</li>
<li><strong>上げすぎない</strong>：何度も転調すると、どこが本当の盛り上がりか分からなくなります。最後のサビの1回だけにするのが効果的です。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」の「1曲まるごと構成」では、ラスサビ（最後のサビ）だけ半音上に転調した構成を自動で生成できます。')}
`,
};

// ---------------------------------------------------------------------------

export const lofiPage: GuidePage = {
  path: 'guide/lofi-chords/',
  title: 'Lo-Fiのコード進行と作り方｜チルな雰囲気を出すセブンス・9thと音作りのコツ',
  description:
    'Lo-Fi（ローファイ・チル）の曲で使われるコード進行を解説。ツーファイブや下降する進行など定番のパターン、7th・9thの重ね方、エレピや揺れ・ノイズの音作り、ゆったりしたリズムの打ち込みのコツを紹介します。',
  summary: 'チル・Lo-Fiで定番のコード進行と、エレピ・ノイズ・ゆるいリズムの作り方。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'production',
  body: `
<p class="lead">作業用BGMなどで人気の<strong>Lo-Fi（ローファイ）</strong>。力の抜けた温かい雰囲気は、ジャズ由来の<strong>セブンス・9thのコード</strong>と、わざと少し古びた質感にした音作りから生まれています。</p>

<h2>Lo-Fiの特徴</h2>
<ul>
<li><strong>コード</strong>：三和音より、M7・m7・9th など音を重ねたコードが中心。</li>
<li><strong>テンポ</strong>：ゆったりめ（BPM70〜90前後が多い）。</li>
<li><strong>リズム</strong>：少しもたれるような、ゆるいハネ（スウィング）。</li>
<li><strong>音質</strong>：高音を削った、こもった音。レコードのノイズや、テープのような音程の揺れ。</li>
</ul>

<h2>定番のコード進行</h2>
<h3>ツーファイブワン（IIm7→V7→IM7）</h3>
<p>ジャズでもっとも基本的な進行です。Lo-Fiの土台としてよく使われます。</p>
${progressionStrip([step(1, 'min7'), step(4, 'dom7'), step(0, 'maj7')])}

<h3>ゆっくり下がっていく進行（IVM7→IIIm7→IIm7→IM7）</h3>
<p>ルートが1音ずつ下がっていく、穏やかで落ち着いた進行です。ループさせても主張しすぎないので、BGM的な曲に向いています。</p>
${progressionStrip([step(3, 'maj7'), step(2, 'min7'), step(1, 'min7'), step(0, 'maj7')])}

<h3>イチ・ロク・ニー・ゴー（IM7→VIm7→IIm7→V7）</h3>
<p>V7 で終わってまた IM7 に戻る、ループ向きの進行です。</p>
${progressionStrip([step(0, 'maj7'), step(5, 'min7'), step(1, 'min7'), step(4, 'dom7')])}

<h2>9thを重ねて、さらにチルに</h2>
<p>7thのコードに、さらに <strong>9th</strong>（ルートの1オクターブ上の2度の音）を足すと、Lo-Fiらしい柔らかい浮遊感が出ます。</p>
<ul>
<li>Dm7（レ・ファ・ラ・ド）→ <strong>Dm9</strong>（レ・ファ・ラ・ド・ミ）</li>
<li>CM7（ド・ミ・ソ・シ）→ <strong>CM9</strong>（ド・ミ・ソ・シ・レ）</li>
</ul>
<p>音が多くて濁るときは、5度の音（Dm9ならラ）を省くとすっきりします。</p>

<h2>音作りのコツ</h2>
<ul>
<li><strong>エレピ（ローズ系）を主役に</strong>：柔らかいエレクトリックピアノは、Lo-Fiのコードと抜群に相性が良い音色です。</li>
<li><strong>高音を削る</strong>：ローパスフィルターで高音を少し落とすと、こもった温かい音になります。</li>
<li><strong>ノイズと揺れを足す</strong>：レコードのパチパチというノイズや、音程がわずかに揺れるエフェクトで、古びた質感を出します。</li>
</ul>
${relatedTool({
  href: '/tools/delay-calc/',
  name: 'ディレイタイム計算',
  text: 'BPMから、テンポに合ったディレイタイムやリバーブの長さの目安を計算できます。ゆったりしたテンポでも、エレピの残響を曲になじませやすくなります。',
})}

<h2>リズムの打ち込み</h2>
<ul>
<li><strong>ハイハットにハネを付ける</strong>：DAWのスウィング（グルーヴ）機能で、8分や16分の裏を少し後ろにずらします。</li>
<li><strong>クオンタイズをかけすぎない</strong>：ノートのタイミングを少しだけずらし、ベロシティにも強弱を付けると、人が演奏しているような「ゆるさ」が出ます。</li>
<li><strong>キックとスネアは控えめに</strong>：アタックを丸くして、音量も抑えめにすると、チルな雰囲気を壊しません。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」では、雰囲気タグ「チル・Lo-Fi」を選ぶだけで、セブンス系のコード進行と伴奏を自動生成できます。響きスタイルを「都会的（7th・9th系）」にすると、さらにLo-Fiらしい響きになります。', { mood: 'lofi_chill', label: 'Lo-Fiの雰囲気' })}
`,
};

// ---------------------------------------------------------------------------

export const citypopPage: GuidePage = {
  path: 'guide/citypop-chords/',
  title: 'シティポップのコード進行と作り方｜80年代風のおしゃれな響きを出すコツ',
  description:
    'シティポップで使われるコード進行を解説。M7・9thの響き、IV/V（分数コード）、丸サ進行、ツーファイブなど定番のパターンと、エレピ・カッティングギター・ベース・ブラスの音作り、16ビートのリズムのコツを紹介します。',
  summary: '80年代風のおしゃれなコード進行と、エレピ・カッティング・16ビートの作り方。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'production',
  body: `
<p class="lead"><strong>シティポップ</strong>は、1970年代後半〜80年代の日本で生まれた、都会的で洗練された雰囲気のポップスです。近年は海外でも再評価され、今のJ-POPやボカロ曲にもその要素が多く取り入れられています。</p>

<h2>シティポップの響きの特徴</h2>
<ul>
<li><strong>M7・9thのコード</strong>：明るさの中に、少しの切なさや大人っぽさを含んだ響き。</li>
<li><strong>分数コード</strong>：特に <code>IV/V</code> のような、柔らかいドミナント。</li>
<li><strong>キーの外の音</strong>：<a href="/guide/secondary-dominant/">セカンダリードミナント</a>などによる、おしゃれな「寄り道」。</li>
</ul>

<h2>定番のコード進行</h2>
<h3>IVM7→IIIm7→VIm7</h3>
<p><a href="/guide/oudou/">王道進行</a>から V を抜いたような形で、セブンスの響きを生かした、都会的で少し切ない進行です。</p>
${progressionStrip([step(3, 'maj7'), step(2, 'min7'), step(5, 'min7')])}

<h3>丸サ進行</h3>
<p><a href="/guide/marusa/">丸サ進行</a>（IVM7→III7→VIm7→Vm7→I7）は、シティポップの雰囲気を手軽に出せる代表的な進行です。</p>

<h3>ツーファイブと IV/V</h3>
<p><code>IIm7→V7→IM7</code> のツーファイブは、シティポップでも頻繁に使われます。V7 を <code>IV/V</code>（キーCなら F/G）に置き換えると、柔らかく浮遊感のある響きになり、一気にシティポップらしくなります。</p>
<p>例：<code>Dm7 → F/G → CM7</code>（詳しくは<a href="/guide/slash-chords/">分数コードの解説</a>を参照）</p>

<h2>音作りのポイント</h2>
<ul>
<li><strong>エレピ</strong>：きらびやかなエレクトリックピアノで、M7・9thのコードを鳴らします。</li>
<li><strong>カッティングギター</strong>：歯切れよく短く刻む、クリーンなギター。コーラスをかけると80年代らしい広がりが出ます。</li>
<li><strong>ベース</strong>：16分音符のシンコペーションを多用した、よく動くベースライン（<a href="/guide/bassline/">ベースラインの作り方</a>も参照）。</li>
<li><strong>ブラス</strong>：短く「パッ」と鳴らすブラスセクションで、華やかなアクセントを付けます。</li>
</ul>
${relatedTool({
  href: '/tools/delay-calc/',
  name: 'ディレイタイム計算',
  text: 'BPMから、ギターやエレピに掛けるディレイタイムと、リバーブの長さの目安を計算できます。',
})}

<h2>リズムの打ち込み</h2>
<ul>
<li><strong>16ビート</strong>：ハイハットを16分音符で刻み、強弱を付けて細かいノリを出します。</li>
<li><strong>コードの変わり目を少し前に</strong>：次のコードを小節の頭より少しだけ早く鳴らす（食う）と、軽快なグルーヴが生まれます。</li>
</ul>

${toolCta('「DTM作曲支援ラボ」では、雰囲気タグ「夜中のドライブ」を選ぶと、80年代シティポップ風のコード進行と伴奏を自動生成できます。', { mood: 'midnight_drive_citypop', label: 'シティポップの雰囲気' })}
`,
};

export const MORE_ARTICLES: GuidePage[] = [
  progressionBasicsPage,
  borrowedChordsPage,
  slashChordsPage,
  modulationPage,
  lofiPage,
  citypopPage,
];
