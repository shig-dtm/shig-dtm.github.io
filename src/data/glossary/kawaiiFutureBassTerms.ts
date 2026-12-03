// ============================================================================
// kawaiiFutureBassTerms.ts
// ユーザーの主要制作ジャンルである「Kawaii Future Bass」に特化した用語データ。
// 汎用EDM用語（edm-sound-*、edm-drop等）と重複する概念は作らず、
// Kawaii Future Bass特有のニュアンス・技法にのみ新規用語を立てる。
// 既存の汎用用語はrelatedIdsで積極的にクロスリンクする。
// ============================================================================

import type { GlossaryTerm } from '@/types';

export const KAWAII_FUTURE_BASS_TERMS: GlossaryTerm[] = [
  {
    id: 'kfb-genre-overview',
    guidePath: 'guide/kawaii-future-bass/',
    term: 'Kawaii Future Bass（ジャンル概論）',
    reading: 'かわいいふゅーちゃーべーす',
    readingAliases: ['kawaii future bass', 'kfb'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning:
      'Future Bassのコード感・音圧に、アニメ/J-POP的なメロディとかわいらしいボーカルチョップを組み合わせた日本発祥のEDMサブジャンル。',
    plainExplanation:
      'ベースとなるビートの構造はそのままに、キラキラした装飾音を増やして、メロディを主役にして思いきり歌わせる方向に味付けし直したアレンジ、というイメージ。土台のリズムは変えず、彩りと旋律の美しさを前面に出す方向性。',
    dawUsage:
      'このアプリでは「1曲構成ジェネレーター」の「Kawaii Future Bass」プリセットで、Verse→Build-up→Dropの基本骨格を自動生成できる。音作りはHALion Sonicのベル系・トイ系プリセットとメロディックなシンセリードを中心に組み立てる。',
    relatedIds: ['edm-drop', 'edm-buildup', 'kfb-major7-9-chords', 'kfb-vocal-chop-pitch-shift'],
  },
  {
    id: 'kfb-major7-9-chords',
    term: 'メジャーセブンス／ナインスコードの多用',
    reading: 'めじゃーせぶんすないんすこーどのたよう',
    readingAliases: ['maj7', 'maj9', 'add9'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '三和音だけでなく7th・9thを重ねた、甘く煌びやかな響きのコードを多用して「キラキラ感」を作る手法。',
    plainExplanation:
      'シンプルな三和音のハーモニーに、装飾的な響きの音（テンションノート）を足して奥行きを豊かにするテクニックに近い。基本の和音進行は変えず、音の「色づけ」だけを足すイメージ。',
    dawUsage:
      'このアプリの「もっとおしゃれにする」機能（adjustMakeFancier）で生成される彩りコードが、まさにこのテンション付加の考え方に基づく。HALion Sonicのパッド/ピアノ系音色で鳴らすと響きが映える。',
    relatedIds: ['tension-chord', 'diatonic-chord', 'kfb-fast-chord-change'],
  },
  {
    id: 'kfb-fast-chord-change',
    term: '1小節内でのダイアトニックコード早回し',
    reading: 'いちしょうせつないでのだいあとにっくこーどはやまわし',
    readingAliases: ['fast chord change'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '1小節の中で2〜4個のコードを目まぐるしく切り替え、ポップスのような展開の速さと情報量を生む進行法。',
    plainExplanation:
      'ゆったり1小節に1つの和音を当てるのではなく、拍ごとにコードを切り替えていく、せりふを畳みかけるように展開が進んでいくイメージの和声変化。聴き手を飽きさせない密度の高いハーモニー運びになる。',
    dawUsage:
      'コード進行生成時のmeasureCountを増やすのではなく、1小節内のコード数を増やす打ち込みが必要。現状の進行ジェネレーターは1小節1コードが基本のため、このテンポ感を出したい場合はピアノロールで手動調整するのが現実的。',
    relatedIds: ['kfb-major7-9-chords', 'diatonic-chord'],
  },
  {
    id: 'kfb-triplet-lead',
    term: '三連符主体のリードフレーズ',
    reading: 'さんれんぷしゅたいのりーどふれーず',
    readingAliases: ['triplet lead'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '4分・8分ではなく3連符のノリでシンセリードのフレーズを組み立て、Future Bass特有の跳ねる疾走感を出す技法。',
    plainExplanation:
      '一定のテンポで歩いているところに、急に3拍ずつでバウンドするようなリズムが挟まる感覚に近い。拍の分割を変えることで、同じテンポでも体感速度が変わる効果を狙う。',
    dawUsage:
      'ピアノロールのグリッドを3連符（Triplet）表示に切り替えてリードを打ち込む。お使いのDAWのクオンタイズプリセット（例: Cubaseでは「1/16 Triplet」等）を選ぶと正確に配置できる。',
    relatedIds: ['kfb-pitch-bend-lead', 'edm-sound-lead'],
  },
  {
    id: 'kfb-pitch-bend-lead',
    term: 'ピッチベンドリード（"ヒュンヒュン"系シンセ）',
    reading: 'ぴっちべんどりーど',
    readingAliases: ['pitch bend lead', 'ヒュンヒュン'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '音の立ち上がりで大きくピッチを下から/上からベンドさせ、弾力のある可愛らしい質感を出すリードシンセの演奏法。',
    plainExplanation:
      '音程を滑らかに繋げて、「しゃくり上げる」ように聞かせる表現方法。装飾的でキャッチーな耳残りを作る。',
    dawUsage:
      '既存の汎用「Pitch Bend」概念のEDM演出版。MIDIノートの直前にピッチベンドのオートメーションを急勾配で書き込む、またはモノフォニックシンセのポルタメント設定を強めにする。',
    relatedIds: ['pitch-bend', 'kfb-triplet-lead', 'edm-sound-lead'],
  },
  {
    id: 'kfb-bell-pluck-layer',
    term: 'ベル／グロッケン系プラックのレイヤリング',
    reading: 'べるぐろっけんけいぷらっくのれいやりんぐ',
    readingAliases: ['bell layer', 'glockenspiel layer'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'メロディやコードにベル・グロッケン・鈴系の高音プラックを重ね、キラキラとした「かわいい」質感を加える手法。',
    plainExplanation:
      'メロディの上にキラキラした高音を重ねて、曲全体に輝きを添える役割。主役ではなく、彩りを添える脇役的なパート。',
    dawUsage:
      '既存の「Pluck（edm-sound-pluck）」の中でも特にベル/チェレスタ系の音色を選び、メロディトラックと同じノートを1オクターブ上で薄く重ねるレイヤー用トラックを追加する。',
    relatedIds: ['edm-sound-pluck', 'kfb-toy-piano-chime', 'edm-sound-lead-sub-layering'],
  },
  {
    id: 'kfb-vocal-chop-pitch-shift',
    term: 'ピッチシフトを伴うかわいい系ボーカルチョップ',
    reading: 'ぴっちしふとをともなうかわいいけいぼーかるちょっぷ',
    readingAliases: ['kawaii vocal chop'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'ボーカルサンプルを細かく切り刻むだけでなく、さらにピッチを上げてコードトーンに合わせることで「舌足らずで可愛い」声色を作る技法。',
    plainExplanation:
      '声の素材をわざと高い音域に移調して、幼さや透明感のある声色を演出する方法。素材そのものを変質させて、狙った質感を作り出す。',
    dawUsage:
      '汎用の「Vocal Chop（edm-sound-vocal-chop）」に加え、VariAudio（Cubase）やPitch Shiftでチョップ素材をコードのルート/3rd/5thに追従させるとKawaii Future Bass特有の響きになる。',
    relatedIds: ['edm-sound-vocal-chop', 'kfb-major7-9-chords'],
  },
  {
    id: 'kfb-kick-snare-backbeat',
    term: '四つ打ちキック＋裏打ちスネアの組み合わせ',
    reading: 'よつうちきっくとうらうちすねあのくみあわせ',
    readingAliases: ['four on floor backbeat'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '全拍キックを踏みながら2拍4拍（裏打ち含む）にスネア/クラップを重ね、Dropで弾むようなグルーヴを作るドラム構成。',
    plainExplanation:
      '時計のように規則正しく刻まれる低音のビートの上に、裏拍にアクセントを入れる軽快な音を重ねる組み合わせに近い。土台は規則的、上モノは弾む、という二層構造。',
    dawUsage:
      'このアプリの「ドラムを生成する」で「四つ打ち」パターンを選び、スネアのベロシティを裏拍だけ強めに調整する、またはクラップ音源を重ねると質感が増す。',
    relatedIds: ['band-tech-four-on-the-floor', 'edm-drop', 'kfb-fast-16th-hihat'],
  },
  {
    id: 'kfb-light-sidechain',
    term: '軽めのサイドチェイン・ダッキング',
    reading: 'かるめのさいどちぇいんだっきんぐ',
    readingAliases: ['light sidechain'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'Big RoomやDubstepほど強くは潰さず、キックに合わせてパッドやコードをごく浅く凹ませる程度に留めるサイドチェイン処理。',
    plainExplanation:
      '誰かが話し始めた瞬間だけ、周りの音がほんの少し静かになる「呼吸を合わせる」ような調整に近い。EDMのような強いポンピング感ではなく、自然な一体感を優先する。',
    dawUsage:
      '既存の「Sidechain（sidechain）」の設定値を控えめにする（Reduction -2〜-4dB程度、Release短め）。かけ過ぎるとKawaii Future Bass特有の「歌心」が失われるため注意。',
    relatedIds: ['sidechain', 'kfb-kick-snare-backbeat'],
  },
  {
    id: 'kfb-filter-buildup',
    term: 'フィルター開閉によるキラキラ系ビルドアップ',
    reading: 'ふぃるたーかいへいによるきらきらけいびるどあっぷ',
    readingAliases: ['sparkle buildup'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'ノイズではなくパッドやアルペジオのフィルターを徐々に開き、煌びやかさが増していくことでDropへの期待感を作るビルドアップ手法。',
    plainExplanation:
      '細かい音の粒が少しずつ音域を広げながら増えていき、音全体がだんだん明るく輝いていくように感じられる、盛り上がりの演出。',
    dawUsage:
      '既存の「Build-up（edm-buildup）」「Filter Sweep（edm-sound-filter-sweep）」の組み合わせ。ノイズSweep一辺倒にせず、きらびやかなアルペジオ音源のCutoffオートメーションを主役にするのがKawaii Future Bass流。',
    relatedIds: ['edm-buildup', 'edm-sound-filter-sweep', 'kfb-bell-pluck-layer'],
  },
  {
    id: 'kfb-pitch-slide-ornament',
    term: 'ピッチスライド装飾音',
    reading: 'ぴっちすらいどそうしょくおん',
    readingAliases: ['pitch slide ornament'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'メロディの音と音の間を滑らかに繋ぐ短いピッチスライドを挟み、フレーズに「くねり」や愛嬌を加える装飾技法。',
    plainExplanation:
      '音と音の間をなめらかに滑らせて繋ぎ、表情をつける演奏方法。かっちりした音階移動ではなく、あえて「ふにゃっ」とした移行を作る。',
    dawUsage:
      'MIDIノートの末尾〜次ノート頭にかけて短いピッチベンドカーブを書く。シンセ側のポルタメントタイムを10〜30ms程度に設定しても近い効果が出せる。',
    relatedIds: ['glissando-slide', 'kfb-pitch-bend-lead'],
  },
  {
    id: 'kfb-melodic-breakdown',
    term: 'メロディを魅せる「映え」ブレイクダウン',
    reading: 'めろでぃをみせるはえぶれいくだうん',
    readingAliases: ['melodic breakdown'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'ビートを落とし、ボーカルやリードメロディの美しさを前面に出す、Kawaii Future Bass特有の"聴かせる"ブレイクダウン区間。',
    plainExplanation:
      '周りの音が一旦静まり、主役のメロディだけが伴奏を最小限にしてじっくり歌い上げる場面。汎用EDMのBreakdownが「溜め」重視なのに対し、こちらは「旋律の美しさ」そのものが主役になる。',
    dawUsage:
      '既存の「Breakdown（edm-breakdown）」の考え方をベースに、ドラムを完全に抜いてメロディ・パッド・軽いアルペジオだけを残す。リバーブを深めにかけ、メロディの余韻を強調する。',
    relatedIds: ['edm-breakdown', 'kfb-high-register-arrangement'],
  },
  {
    id: 'kfb-toy-piano-chime',
    term: 'トイピアノ・チャイム系の装飾音色',
    reading: 'といぴあのちゃいむけいのそうしょくおんしょく',
    readingAliases: ['toy piano', 'chime'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'あえて素朴でおもちゃっぽい音色（トイピアノ・ミュージックボックス・チャイム）を使い、無邪気で可愛らしい世界観を演出する手法。',
    plainExplanation:
      '子供向けアニメのBGMで使われるオルゴールの響きのように、あえて洗練された音ではなく、素朴で可愛らしい質感を選ぶ美学。',
    dawUsage:
      'HALion SonicのKeyboardカテゴリにある「Toy Piano」「Music Box」系プリセットをイントロや間奏のオブリガートに使うと効果的。',
    relatedIds: ['kfb-bell-pluck-layer', 'kfb-anime-vocaloid-sample'],
  },
  {
    id: 'kfb-anime-vocaloid-sample',
    term: 'アニメ・VOCALOID風ボーカルサンプル',
    reading: 'あにめぼーかろいどふうぼーかるさんぷる',
    readingAliases: ['vocaloid風', 'anime vocal'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'VOCALOIDやアニメソング的な発音・抑揚のボーカルサンプルを使い、ジャンルの「和製ポップ」らしさを強調する手法。',
    plainExplanation:
      '同じ歌でも歌い方や声の表情次第で全く違う印象になるのと同じで、素材となるボーカルの「声の個性」そのものがジャンルの空気感を決定づける。',
    dawUsage:
      'サンプルパックやVOCALOID書き出し音源をオーディオトラックに読み込み、ボーカルチョップ（kfb-vocal-chop-pitch-shift）加工のベース素材として使う。',
    relatedIds: ['kfb-vocal-chop-pitch-shift', 'kfb-toy-piano-chime'],
  },
  {
    id: 'kfb-high-register-arrangement',
    term: '高音域を活かしたアレンジメント',
    reading: 'こうおんいきをいかしたあれんじめんと',
    readingAliases: ['high register arrangement'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'リード・コード・装飾音のすべてを比較的高い音域に配置し、軽やかで透明感のあるサウンドスケープを作る編曲方針。',
    plainExplanation:
      '高い音域の音を中心にして音を重ねると、同じ和音でも重厚さより軽やかさが前に出てくるのと同じ原理。',
    dawUsage:
      'コード伴奏・メロディ・対旋律を通常より1オクターブ高めに配置し、低音はベースラインとキックだけに任せることで音域のバランスを取る。',
    relatedIds: ['kfb-melodic-breakdown', 'kfb-wide-stereo-synth'],
  },
  {
    id: 'kfb-fast-16th-hihat',
    term: '疾走感のある16分ハイハット',
    reading: 'しっそうかんのあるじゅうろくぶんはいはっと',
    readingAliases: ['16th hihat'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '16分音符で絶え間なく刻み続けるハイハットにより、テンポ以上の疾走感・畳みかける勢いを生むドラム処理。',
    plainExplanation:
      '細かい刻みを絶え間なく続けることで、実際のテンポより速く感じさせる効果を生むテクニックと同じ。曲全体の体感速度を底上げする。',
    dawUsage:
      '既存の「8ビート」ドラムパターンのハイハットを16分音符に細分化し、裏拍のベロシティを少し弱めにしてノリを出す。オープン/クローズを混ぜるとさらに表情が出る。',
    relatedIds: ['band-tech-hihat-open-close', 'kfb-kick-snare-backbeat'],
  },
  {
    id: 'kfb-frequent-key-change',
    term: 'サビに向けた頻繁な転調',
    reading: 'さびにむけたひんぱんなてんちょう',
    readingAliases: ['frequent key change'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: 'バンド・ポップス由来の転調文化を取り入れ、Build-upからDropにかけてキーを上げることで高揚感をさらに強調する手法。',
    plainExplanation:
      'J-POPのラストサビで調が上がる「転調」の発想を、Drop直前に応用したもの。同じフレーズでも調が上がるだけで「もう一段上がった」という感覚を聴き手に与える。',
    dawUsage:
      '既存の「転調（band-key-change）」の考え方をDrop直前に適用する。このアプリでは新しいセクションを生成し直し、雰囲気タグのキー設定を半音〜全音上げてから再生成するのが簡単。',
    relatedIds: ['band-key-change', 'edm-drop'],
  },
  {
    id: 'kfb-wide-stereo-synth',
    term: '広がりのあるステレオ感のシンセレイヤー',
    reading: 'ひろがりのあるすてれおかんのしんせれいやー',
    readingAliases: ['wide stereo synth'],
    category: 'Kawaii Future Bass',
    genre: ['EDM'],
    shortMeaning: '同じフレーズを複数音色でユニゾン・デチューンしつつ左右に広く定位させ、分厚く広がりのあるサウンドステージを作る手法。',
    plainExplanation:
      '同じ旋律を複数の音色で重ねて、左右から包み込むように響かせる、広がりのあるサウンドを作る発想。',
    dawUsage:
      '既存の「Unison（unison）」にパンニングを組み合わせ、同系統の音色を2〜3レイヤー重ねて左右に振り分ける。StereoImager（mix-stereo-imager）で広がりを最終調整する。',
    relatedIds: ['unison', 'mix-stereo-imager', 'kfb-high-register-arrangement'],
  },
];
