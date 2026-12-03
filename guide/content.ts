// ============================================================================
// guide/content.ts
// 解説ページ（作曲ガイド）の記事本文。
// コードの綴りは guide/theory.ts で全キー分を機械的に求めているので、本文中で
// 手書きするのはキーCの例だけにしている（手書きの表による綴り間違いを防ぐため）。
// ============================================================================

import { CATEGORY_LABEL, keyTable, note, progressionStrip, relatedTool, toolCta, type GuideCategory, type GuidePage } from './render';
import { EXTRA_ARTICLES } from './content-extra';
import { MORE_ARTICLES } from './content-more';
import { TOOLS, toolCard } from './tools';
import type { ProgressionStep } from './theory';

const PUBLISHED = '2026-12-01';

const OUDOU: ProgressionStep[] = [
  { degree: 3, quality: 'maj7' },
  { degree: 4, quality: 'dom7' },
  { degree: 2, quality: 'min7' },
  { degree: 5, quality: 'min' },
];

const KOMURO: ProgressionStep[] = [
  { degree: 5, quality: 'min' },
  { degree: 3, quality: 'maj' },
  { degree: 4, quality: 'maj' },
  { degree: 0, quality: 'maj' },
];

const MARUSA: ProgressionStep[] = [
  { degree: 3, quality: 'maj7' },
  { degree: 2, quality: 'dom7' },
  { degree: 5, quality: 'min7' },
  { degree: 4, quality: 'min7' },
  { degree: 0, quality: 'dom7' },
];

const CANON: ProgressionStep[] = [
  { degree: 0, quality: 'maj' },
  { degree: 4, quality: 'maj' },
  { degree: 5, quality: 'min' },
  { degree: 2, quality: 'min' },
  { degree: 3, quality: 'maj' },
  { degree: 0, quality: 'maj' },
  { degree: 3, quality: 'maj' },
  { degree: 4, quality: 'maj' },
];

const DIATONIC: ProgressionStep[] = [
  { degree: 0, quality: 'maj' },
  { degree: 1, quality: 'min' },
  { degree: 2, quality: 'min' },
  { degree: 3, quality: 'maj' },
  { degree: 4, quality: 'maj' },
  { degree: 5, quality: 'min' },
  { degree: 6, quality: 'dim' },
];

const degreePage: GuidePage = {
  path: 'guide/degree/',
  title: 'コード進行の度数（ディグリー）表記の読み方｜IV→V→IIIm→VImの意味',
  description:
    'コード進行でよく見る「IV→V→IIIm→VIm」のような度数（ディグリー）表記の読み方を、DTM初心者向けに解説。ダイアトニックコードの一覧（全12キー）と、トニック・サブドミナント・ドミナントの役割も紹介します。',
  summary: '「IV→V→IIIm→VIm」の読み方。ダイアトニックコード全12キー表と、コードの3つの役割。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'basics',
  body: `
<p class="lead">コード進行の解説でよく見る「IV→V→IIIm→VIm」のようなローマ数字。これは<strong>度数（ディグリー）表記</strong>と呼ばれ、キーに関係なく進行の形を表すための書き方です。読めるようになると、有名な進行をどのキーにも持っていけるようになります。</p>

<h2>度数表記とは</h2>
<p>度数表記は、「そのキーの何番目の音から作ったコードか」をローマ数字で表したものです。キーCなら、ドレミファソラシの順に I〜VII の番号が付きます。</p>
<ul>
<li><strong>I</strong> = ド（C）、<strong>II</strong> = レ（D）、<strong>III</strong> = ミ（E）、<strong>IV</strong> = ファ（F）、<strong>V</strong> = ソ（G）、<strong>VI</strong> = ラ（A）、<strong>VII</strong> = シ（B）</li>
</ul>
<p>たとえば「IV→V→IIIm→VIm」は、キーCなら <code>F→G→Em→Am</code>、キーGなら <code>C→D→Bm→Em</code> になります。コード名は変わっても、<strong>音の並び方の関係は同じ</strong>なので、聴いたときの印象も同じです。</p>

<h3>記号の読み方</h3>
<ul>
<li><code>m</code>：マイナーコード（例: <code>VIm</code> はキーCなら Am）</li>
<li><code>7</code>：セブンスコード（例: <code>V7</code> はキーCなら G7）</li>
<li><code>M7</code>：メジャーセブンスコード（例: <code>IVM7</code> はキーCなら FM7）</li>
<li><code>m7</code>：マイナーセブンスコード（例: <code>IIm7</code> はキーCなら Dm7）</li>
</ul>
${note(
  '<p>英語圏の資料では、マイナーコードを小文字で <code>vi</code> のように書くことが多いです。<code>VIm</code> と <code>vi</code> は同じ意味なので、どちらの表記を見ても読み替えられるようにしておくと便利です。</p>'
)}

<h2>ダイアトニックコード</h2>
<p>キーの音階（ドレミファソラシ）の音だけで作ったコードを<strong>ダイアトニックコード</strong>と呼びます。メジャーキーでは、次の7つが基本になります。</p>
${progressionStrip(DIATONIC)}
<p>度数ごとにメジャー／マイナーが決まっているのがポイントです。<strong>I・IV・V はメジャー</strong>、<strong>IIm・IIIm・VIm はマイナー</strong>、<strong>VIIdim はディミニッシュ</strong>になります。セブンスを加えると、キーCでは <code>CM7・Dm7・Em7・FM7・G7・Am7・Bm7(♭5)</code> です。</p>

<h3>全12キーのダイアトニックコード表</h3>
<p>カッコ内は、同じ調号を使う短調（平行調）です。たとえばキーCとAmは同じダイアトニックコードを使います。</p>
${keyTable(DIATONIC, 'メジャーキーごとのダイアトニックコード（三和音）')}
${relatedTool({
  href: '/tools/scale-chart/',
  params: { root: '0', scale: 'major' },
  name: 'スケール・コード早見表',
  text: 'キーを選ぶと、スケールの音・鍵盤図・ダイアトニックコード（セブンス付きも）をまとめて表示します。マイナーや教会旋法にも対応しています。',
})}

<h2>コードの3つの役割</h2>
<p>ダイアトニックコードは、働きによって大きく3つのグループに分けられます。</p>
<ul>
<li><strong>トニック（T）</strong>：I・IIIm・VIm。落ち着く、安定した響き。曲の始まりや終わりに置かれやすい。</li>
<li><strong>サブドミナント（S）</strong>：IV・IIm。少し動き出す、広がりのある響き。</li>
<li><strong>ドミナント（D）</strong>：V・VIIdim。緊張感があり、トニック（特に I）に戻りたくなる響き。</li>
</ul>
<p>「S→D→T」の流れ（例: <code>IV→V→I</code>）は、もっとも基本的な「解決する」動きです。有名な進行の多くは、この流れを少しずらしたり、置き換えたりして作られています。たとえば王道進行 <code>IV→V→IIIm→VIm</code> は、V のあとに I ではなく同じトニック仲間の IIIm に進むことで、解決しきらない切なさを生んでいます。</p>
${relatedTool({
  href: '/tools/key-finder/',
  params: { chords: 'C F G C' },
  name: 'キー判定ツール',
  text: 'コード進行を入力すると、キーを推定して各コードの度数と役割（トニック・サブドミナント・ドミナント）を表示します。手持ちの進行で試してみてください。',
})}

${toolCta('「DTM作曲支援ラボ」では、雰囲気を選ぶだけでコード進行を自動生成し、好きなキーに移調してMIDIで書き出せます。度数の考え方を、実際の音で確かめてみてください。')}
`,
};

const oudouPage: GuidePage = {
  path: 'guide/oudou/',
  title: '王道進行とは？IV→V→IIIm→VImが切なく盛り上がる理由と全キーのコード表',
  description:
    'J-POPやアニソンのサビで定番の「王道進行（IVM7→V7→IIIm7→VIm）」を解説。切なさと高揚感が出る理由、全12キーのコード表、DTMで使うときのアレンジのコツを紹介します。',
  summary: 'J-POP・アニソンのサビの定番。切なさと高揚感が出る理由と、全キー表・アレンジのコツ。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'progressions',
  body: `
<p class="lead">J-POPやアニソンのサビで、とにかくよく使われるコード進行が<strong>王道進行</strong>です。「切ないのに盛り上がる」という独特の雰囲気があり、聴けば「あ、この感じ」と分かる人も多いはずです。</p>

<h2>王道進行とは</h2>
<p>王道進行は、度数表記で <strong>IV→V→IIIm→VIm</strong> と進むコード進行です。キーCなら <code>F→G→Em→Am</code> になります。実際の曲では、セブンスを加えた次の形がよく使われます。</p>
${progressionStrip(OUDOU)}
<p>日本のヒット曲で定番になったことから「王道」と呼ばれるようになった通称で、英語圏でも日本由来の呼び名として "Royal Road progression" と紹介されることがあります。</p>
${note('<p>ローマ数字の読み方が分からない場合は、先に<a href="/guide/degree/">度数（ディグリー）表記の読み方</a>を読むと理解しやすくなります。</p>')}

<h2>なぜ切なく、盛り上がるのか</h2>
<h3>1. 安定したコード（I）から始まらない</h3>
<p>多くの曲は、そのキーの中心である I（キーCならC）を軸にしています。王道進行は、少し広がりのある <strong>IV（サブドミナント）</strong>から始まるので、「何かが動き出す」ような前向きな印象になります。</p>

<h3>2. V のあとに I へ「解決しない」</h3>
<p>V（ドミナント）は、I に戻りたくなる強い引力を持つコードです。王道進行では、そこで I ではなく <strong>IIIm</strong> に進みます。IIIm（Em: ミ・ソ・シ）は I（C: ド・ミ・ソ）と2つの音が共通しているため、「戻ったような、戻りきらないような」響きになります。これが王道進行の<strong>切なさ</strong>の正体です。</p>

<h3>3. マイナーで着地して、また上昇する</h3>
<p>最後の VIm（Am）は、平行調（短調）の中心になるコードです。一度暗めに着地してから、次の周回で IV に戻ると、再び視界が開けるような高揚感が生まれます。<strong>何周繰り返しても自然につながる</strong>ので、サビのループに向いています。</p>

<h2>全12キーのコード表</h2>
<p>使いたいキーの行をそのまま打ち込めば、王道進行になります。カッコ内は平行調です。</p>
${keyTable(OUDOU, '王道進行（IVM7→V7→IIIm7→VIm）のキー別コード')}
${relatedTool({ href: '/tools/transpose/', name: '移調ツール', text: '王道進行のコード譜を、好きなキーに移調できます（カポの位置の早見表付き）。' })}

<h2>DTMで使うときのコツ</h2>
<h3>8小節目で I に着地させる</h3>
<p>4小節の王道進行を2周するとき、2周目の最後を <code>IV→V→I</code> にすると、サビの区切りがはっきりします。ずっとループさせたい場合は VIm で終わり、区切りたい場合は I で終える、と使い分けるのがおすすめです。</p>

<h3>IIIm を III7 に変えて、ドラマチックに</h3>
<p>3つ目のコードを <code>IIIm7（Em7）</code> から <code>III7（E7）</code> に変えると、次の VIm（Am）へ強く引っ張られる、よりドラマチックな響きになります（<a href="/guide/secondary-dominant/">セカンダリードミナント</a>と呼ばれるテクニックです）。III7 はキーの音階にない音（キーCなら G♯）を含むので、メロディがその音とぶつからないか確認しましょう。</p>

<h3>伴奏はシンプルでも成立する</h3>
<p>進行そのものに表情があるので、ベースはルート音を8分音符で刻むだけでも十分に疾走感が出ます。ピアノやパッドは、セブンスや9thを足すと都会的な雰囲気になります。</p>

${toolCta('「DTM作曲支援ラボ」の「有名進行から生成」で王道進行を選ぶと、好きなキーで伴奏付きのコード進行を作り、MIDIファイルとしてDAWに読み込めます。', { progression: 'oudou', label: '王道進行' })}
`,
};

const komuroPage: GuidePage = {
  path: 'guide/komuro/',
  title: '小室進行とは？VIm→IV→V→Iの哀愁と疾走感、全キーのコード表',
  description:
    '90年代J-POPで多用された「小室進行（VIm→IV→V→I）」を解説。マイナーから始まって明るく解決する仕組み、全12キーのコード表、ダンスミュージックやDTMでのアレンジのコツを紹介します。',
  summary: 'マイナーから始まり明るく解決する、哀愁と疾走感の進行。全キー表とアレンジのコツ。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'progressions',
  body: `
<p class="lead"><strong>小室進行</strong>は、90年代のJ-POPで多用された、哀愁と疾走感をあわせ持つコード進行です。今でもアニソンやボカロ曲、ダンスミュージックで定番として使われています。</p>

<h2>小室進行とは</h2>
<p>小室進行は、度数表記で <strong>VIm→IV→V→I</strong> と進むコード進行です。キーCなら <code>Am→F→G→C</code> になります。音楽プロデューサーの小室哲哉さんが手がけた楽曲で多く使われたことから、この名前で呼ばれています。</p>
${progressionStrip(KOMURO)}
${note('<p>ローマ数字の読み方は<a href="/guide/degree/">度数（ディグリー）表記の読み方</a>で解説しています。</p>')}

<h2>哀愁と疾走感が生まれる理由</h2>
<h3>マイナーで始まり、メジャーで終わる</h3>
<p>最初の VIm（Am）は短調の中心になるコードなので、聴き始めは<strong>哀愁</strong>のある響きになります。そこから IV→V と上がっていき、最後に I（C）へ解決すると、一気に視界が明るく開けます。<strong>暗→明</strong>の流れが、4小節のなかに収まっているのが特徴です。</p>

<h3>I から VIm への戻りがなめらか</h3>
<p>ループすると、最後の I（C: ド・ミ・ソ）から最初の VIm（Am: ラ・ド・ミ）へ戻ります。この2つは2音が共通しているので、つなぎ目が自然で、何周でも繰り返せます。</p>

<h3>ずっと前に進み続ける</h3>
<p>IV→V→I は、もっとも基本的な「解決する」流れです（<a href="/guide/degree/">コードの3つの役割</a>を参照）。小室進行はこの流れを毎回含むので、<strong>常に前へ進む推進力</strong>があり、四つ打ちのダンスビートとも相性が良くなります。</p>

<h2>全12キーのコード表</h2>
${keyTable(KOMURO, '小室進行（VIm→IV→V→I）のキー別コード')}
${relatedTool({ href: '/tools/transpose/', name: '移調ツール', text: '小室進行のコード譜を、好きなキーに移調できます（カポの位置の早見表付き）。' })}

<h2>同じ4つのコードでも、並べ方で印象が変わる</h2>
<p>小室進行で使う I・IV・V・VIm の4つは、ポップスでもっともよく使われるコードです。並べる順番を変えるだけで、雰囲気が大きく変わります。</p>
<ul>
<li><code>VIm→IV→V→I</code>（小室進行）：哀愁から始まり、明るく解決する</li>
<li><code>I→V→VIm→IV</code>：明るく始まり、少し切なさを残す</li>
<li><code>IV→V→IIIm→VIm</code>（<a href="/guide/oudou/">王道進行</a>）：解決しきらない切なさが続く</li>
</ul>

<h2>DTMで使うときのコツ</h2>
<h3>V を Vsus4→V にして溜めを作る</h3>
<p>3つ目の V（G）を、前半 <code>Gsus4</code>・後半 <code>G</code> に分けると、I へ解決する前の「溜め」が強調されます。サビ前や、サビの最後の周回で使うと効果的です。</p>

<h3>ベースは8分刻み、ドラムは四つ打ち</h3>
<p>小室進行の推進力を活かすなら、ベースはルート音の8分刻み（またはオクターブ移動）、ドラムはキックを毎拍に置く四つ打ちが定番です。シンセのアルペジオを重ねると、90年代風の疾走感が出ます。</p>

${toolCta('「DTM作曲支援ラボ」では、小室進行を好きなキーで生成し、ドラム（四つ打ち）やベースと一緒にMIDIで書き出せます。', { progression: 'komuro', label: '小室進行' })}
`,
};

const marusaPage: GuidePage = {
  path: 'guide/marusa/',
  title: '丸サ進行とは？IVM7→III7→VIm7→Vm7→I7がおしゃれに聞こえる理由',
  description:
    'シティポップやR&B風の曲で人気の「丸サ進行（IVM7→III7→VIm7→Vm7→I7）」を解説。おしゃれに聞こえる理由（セカンダリードミナントとツーファイブ）、全12キーのコード表、メロディの注意点を紹介します。',
  summary: 'シティポップ・R&B風の定番。おしゃれに聞こえる理由と、メロディで気を付けたい音。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'progressions',
  body: `
<p class="lead"><strong>丸サ進行</strong>は、おしゃれでジャジーな雰囲気を手軽に出せるコード進行です。シティポップやR&B風のJ-POP、ボカロ曲などで広く使われています。</p>

<h2>丸サ進行とは</h2>
<p>丸サ進行は、度数表記で <strong>IVM7→III7→VIm7→Vm7→I7</strong> と進むコード進行です。キーCなら <code>FM7→E7→Am7→Gm7→C7</code> になり、4小節目に Vm7 と I7 を半小節ずつ入れるのが一般的な形です。</p>
${progressionStrip(MARUSA, [[0], [1], [2], [3, 4]])}
<p>椎名林檎さんの「丸の内サディスティック」で使われていることから、この名前で呼ばれています。洋楽の "Just the Two of Us" で使われている進行と同じ形として知られ、「Just the Two of Us 進行」と呼ばれることもあります。</p>
${note('<p>ローマ数字の読み方は<a href="/guide/degree/">度数（ディグリー）表記の読み方</a>で解説しています。</p>')}

<h2>おしゃれに聞こえる理由</h2>
<h3>キーの外の音を使った「寄り道」</h3>
<p>丸サ進行の III7（E7）・Vm7（Gm7）・I7（C7）は、キーCのダイアトニックコード（<a href="/guide/degree/">キーの音階だけで作ったコード</a>）ではありません。E7 には G♯、Gm7 と C7 には B♭ という、キーCの音階にない音が含まれています。この<strong>キーの外の音</strong>が、ふつうのポップスとは違う、少し大人びた響きを生みます。</p>

<h3>III7 は VIm7 への「強い引力」</h3>
<p>III7（E7）は、次の VIm7（Am7）を「主役」と見立てたときのドミナント（V7）にあたるコードで、<strong><a href="/guide/secondary-dominant/">セカンダリードミナント</a></strong>と呼ばれます。E7 の G♯ が Am の A へ半音で引っ張られるので、強い流れが生まれます。</p>

<h3>Vm7→I7 は、最初の IVM7 への「ツーファイブ」</h3>
<p>4小節目の Vm7→I7（Gm7→C7）は、キーFでいう IIm7→V7、ジャズでおなじみの<strong>ツーファイブ</strong>です。つまり、次の周回の IVM7（FM7）へ向かって強く引っ張る役割をしています。どこにも完全には着地せず、<strong>常に次のコードへ流れていく</strong>ので、ループさせても飽きにくい進行になっています。</p>

<h2>全12キーのコード表</h2>
${keyTable(MARUSA, '丸サ進行（IVM7→III7→VIm7→Vm7→I7）のキー別コード')}
${relatedTool({ href: '/tools/transpose/', name: '移調ツール', text: '丸サ進行のコード譜を、好きなキーに移調できます（カポの位置の早見表付き）。' })}

<h2>DTMで使うときのコツ</h2>
<h3>セブンスは必ず入れる</h3>
<p>丸サ進行は、M7・7・m7 の響きそのものが雰囲気を作っています。三和音（F→E→Am…）に省略すると、おしゃれさが大きく減ってしまうので、4音以上で鳴らしましょう。エレピ（ローズ系）との相性が抜群です。</p>

<h3>メロディで気を付けたい音</h3>
<ul>
<li><strong>III7（E7）の上</strong>：キーCの感覚で G を伸ばすと、コードの G♯ とぶつかります。G♯ を使うか、B・D・E などコードの音を選ぶと馴染みます。あえて G を当てると「♯9」というブルージーな響きになるので、狙って使うのはアリです。</li>
<li><strong>I7（C7）の上</strong>：B を伸ばすと、コードの B♭ とぶつかります。この小節では B♭ を使うか、B を避けると自然です。</li>
</ul>

<h3>リズムで「ノリ」を出す</h3>
<p>ベースは16分のシンコペーションや、コードが変わる直前に次のルートを先取りする弾き方にすると、R&B・シティポップらしいグルーヴが出ます。</p>

${note('<p>「DTM作曲支援ラボ」の「有名進行から生成」では、1小節1コードで扱いやすいよう、Vm7 を省いた <code>IVM7→III7→VIm7→I7</code> の簡略形で生成します。生成後に4小節目を Vm7＋I7 に分けると、この記事の形になります。</p>')}
${toolCta('丸サ進行を好きなキーで生成して、MIDIファイルとしてDAWに読み込んでみましょう。', { progression: 'marusa', label: '丸サ進行' })}
`,
};

const canonPage: GuidePage = {
  path: 'guide/canon/',
  title: 'カノン進行とは？I→V→VIm→IIIm→IV→I→IV→Vの仕組みとベースラインのコツ',
  description:
    'パッヘルベルの「カノン」に由来する「カノン進行（I→V→VIm→IIIm→IV→I→IV→V）」を解説。感動的に聞こえる理由、なめらかに下がるベースラインの作り方、全12キーのコード表を紹介します。',
  summary: '感動系バラードの定番。下がっていくベースラインの作り方と全キー表。',
  published: PUBLISHED,
  updated: '2026-12-04',
  category: 'progressions',
  body: `
<p class="lead"><strong>カノン進行</strong>は、クラシックの名曲から生まれた、感動的で温かい雰囲気のコード進行です。J-POPのバラードや、卒業・結婚式で流れるような曲で定番になっています。</p>

<h2>カノン進行とは</h2>
<p>カノン進行は、度数表記で <strong>I→V→VIm→IIIm→IV→I→IV→V</strong> と進む8つのコードの進行です。キーCなら <code>C→G→Am→Em→F→C→F→G</code> になります。</p>
${progressionStrip(CANON)}
<p>17世紀の作曲家パッヘルベルの「カノン」で、この進行が繰り返し使われていることが名前の由来です。</p>
${note('<p>ローマ数字の読み方は<a href="/guide/degree/">度数（ディグリー）表記の読み方</a>で解説しています。</p>')}

<h2>感動的に聞こえる理由</h2>
<h3>安定した I から始まり、V で次へつなぐ</h3>
<p>カノン進行は、もっとも安定した I で始まり、最後は I に戻りたくなる V で終わります。そのため、8つ目の V から1つ目の I へ自然に戻り、<strong>何周しても違和感なくつながります</strong>。</p>

<h3>ベースが階段のように下がっていく</h3>
<p>カノン進行の最大の魅力は、ベースラインです。コードの一部を<strong>転回形</strong>（ルート以外の音を一番下にする形）にすると、ベースが「ド→シ→ラ→ソ→ファ→ミ」と1音ずつ下がり、最後は「ファ→ソ」と上がって次の周回へつながります。</p>
<div class="table-wrap"><table><caption>キーCでのカノン進行とベース音</caption>
<thead><tr><th scope="col">コード</th><td>C</td><td>G/B</td><td>Am</td><td>Em/G</td><td>F</td><td>C/E</td><td>F</td><td>G</td></tr></thead>
<tbody><tr><th scope="row">ベース音</th><td>C</td><td>B</td><td>A</td><td>G</td><td>F</td><td>E</td><td>F</td><td>G</td></tr></tbody></table></div>
<p><code>G/B</code> は「Gのコードで、ベースだけB」という意味です。このなめらかな下降が、ゆっくり景色が移り変わっていくような感動を生みます。</p>

<h2>全12キーのコード表</h2>
${keyTable(CANON, 'カノン進行（I→V→VIm→IIIm→IV→I→IV→V）のキー別コード')}
${relatedTool({ href: '/tools/transpose/', name: '移調ツール', text: 'カノン進行のコード譜を、好きなキーに移調できます。<code>G/B</code> のような分数コードも、ベース音ごと移調します。' })}

<h2>DTMで使うときのコツ</h2>
<h3>まずは転回形のベースを打ち込む</h3>
<p>上のベース音のとおりに打ち込むだけで、ぐっとカノン進行らしくなります。ピアノの左手やベーストラックで、全音符・2分音符のゆったりしたリズムにすると、バラードらしい雰囲気になります。</p>

<h3>テンポに合わせて1コードの長さを変える</h3>
<p>バラードなら1小節に1コード（8小節で1周）、アップテンポの曲なら1小節に2コード（4小節で1周）が使いやすいです。</p>

<h3>最後の V を Vsus4→V に</h3>
<p>8つ目の V（G）を <code>Gsus4→G</code> にすると、次の周回の I へ戻る前に「溜め」ができ、サビ前などで盛り上がりを作れます。</p>

${toolCta('「DTM作曲支援ラボ」では、カノン進行を好きなキーで生成し、伴奏パターンと一緒にMIDIで書き出せます。', { progression: 'canon', label: 'カノン進行' })}
`,
};

// 一覧ページ・紹介セクションでは、カテゴリ内でこの配列の順に並ぶ
export const ARTICLES: GuidePage[] = [
  degreePage,
  MORE_ARTICLES[0], // コード進行の作り方
  ...EXTRA_ARTICLES.slice(0, 2), // セカンダリードミナント・メロディの音選び
  ...MORE_ARTICLES.slice(1, 4), // 借用和音・分数コード・転調
  oudouPage,
  komuroPage,
  marusaPage,
  canonPage,
  ...EXTRA_ARTICLES.slice(2), // ドラム・ベース・Kawaii Future Bass
  ...MORE_ARTICLES.slice(4), // Lo-Fi・シティポップ
];

/** 一覧ページと 404 ページで共通の記事カード */
export function articleCard(a: GuidePage): string {
  return `<li><a href="/${a.path}"><span class="t">${a.title.split('｜')[0].split('？')[0]}</span><span class="d">${a.summary}</span></a></li>`;
}

export const CATEGORY_ORDER: GuideCategory[] = ['basics', 'progressions', 'production'];

export const INDEX_PAGE: GuidePage = {
  path: 'guide/',
  title: '作曲ガイド｜コード進行・メロディ・打ち込みの基本',
  description:
    'DTM初心者・作曲初学者向けの作曲ガイド。度数表記やセカンダリードミナント、メロディの音選びなどの基礎から、王道進行・丸サ進行などの有名コード進行、ドラム・ベースの打ち込みやKawaii Future Bassの作り方まで、すぐ使える形で解説します。',
  summary: '',
  published: PUBLISHED,
  body: `
<p class="lead">コード進行とメロディの基礎、J-POPやアニソンで定番の有名進行、ドラム・ベースの打ち込みまで、DTMですぐ使える形で解説しています。コード進行の記事には全12キーのコード表を載せているので、好きなキーでそのまま打ち込めます。</p>
${CATEGORY_ORDER.map(
  (cat) =>
    `<h2>${CATEGORY_LABEL[cat]}</h2>\n<ul class="card-list">\n${ARTICLES.filter((a) => a.category === cat)
      .map(articleCard)
      .join('\n')}\n</ul>`
).join('\n')}
<h2>便利ツール</h2>
<p>移調・キー判定・ディレイタイム計算など、作曲や打ち込みの途中でさっと使えるツールです。（<a href="/tools/">一覧</a>）</p>
<ul class="card-list">
${TOOLS.map(toolCard).join('\n')}
</ul>
${toolCta('解説を読んだら、実際に音を鳴らしてみましょう。「DTM作曲支援ラボ」では、雰囲気や有名進行からコード進行を自動生成し、MIDIファイルとして書き出せます。')}
`,
};
