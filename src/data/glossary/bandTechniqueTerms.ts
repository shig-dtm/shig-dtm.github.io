// ============================================================================
// bandTechniqueTerms.ts
// バンド（ギター・ベース・ドラム）の奏法・リズム用語データ。
// 吹奏楽経験者が「楽器の奏法・合奏指導のどの場面に近いか」を直感的に
// イメージできるよう、windBandAnalogyは具体的な楽器・場面で記述する。
// ============================================================================

import type { GlossaryTerm } from '@/types';

export const BAND_TECHNIQUE_TERMS: GlossaryTerm[] = [
  // --- ギター奏法 ---
  {
    id: 'band-tech-choking',
    term: 'チョーキング（Choking / String Bend）',
    reading: 'ちょーきんぐ',
    readingAliases: ['choking', 'string bend', 'ベンド'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ギターの弦を指で押し上げ（または引き下げ）て張力を変え、音程をなめらかに上げる奏法。',
    windBandAnalogy:
      'クラリネットやホルンが音を出しながらリップスラーやベンドで微妙に音程を揺らし、目的の音へ「しゃくり上げる」ように滑り込ませる感覚に近い。アタックの瞬間ではなく、鳴っている最中に音程そのものが変化していくのが特徴。',
    dawUsage:
      '打ち込みでは該当ノートのピッチベンドを、発音後に目的の半音数までカーブで動かして入力する（キーエディタ下部のピッチベンドレーンでCC/PBオートメーションを描く）。ギターVSTではベンド専用のMIDI CCが用意されている場合もあるので音源のマニュアルを確認する。',
    relatedIds: ['pitch-bend', 'glissando-slide', 'band-tech-hammering'],
  },
  {
    id: 'band-tech-hammering',
    term: 'ハンマリング（Hammering-on）',
    reading: 'はんまりんぐ',
    readingAliases: ['hammering-on', 'hammer-on'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '一度弾いた弦に対し、ピッキングせず左手の指を叩き下ろすだけで次の高い音を鳴らす奏法。',
    windBandAnalogy:
      'フルートやサックスの運指で、タンギングし直さずに指だけを押さえ変えて音をつなぐ「スラー」に近い。1回の発音（アタック）の中で音高だけがレガートに変化していくイメージ。',
    dawUsage:
      '2つ目の音符をベロシティ低めかつノートの重なり（レガート）で入力し、タンギングのアタック感を出さない。ギター専用VSTにはハンマリング用のキースイッチが付いているものがあるので、ある場合はそれを使うと音色まで変化して自然になる。',
    relatedIds: ['band-tech-pulling', 'band-tech-choking'],
  },
  {
    id: 'band-tech-pulling',
    term: 'プリング（Pulling-off）',
    reading: 'ぷりんぐ',
    readingAliases: ['pulling-off', 'pull-off'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '押さえている弦から指を引っかけるように離し、ピッキングなしで低い音へ移る奏法。ハンマリングの逆方向。',
    windBandAnalogy:
      'ハンマリングと同じ「スラーでつなぐ運指」の仲間だが、こちらは高い音から低い音へ指を外して移る向き。木管楽器で上の音から下の音へスラーで降りるときの運指処理に近い。',
    dawUsage:
      'ハンマリングと同様にノートを重ねてレガートにし、2音目のベロシティをやや弱めに設定する。実在のギター演奏を模すならクロスフェードやレガートモードを持つギター音源を使うと処理が自動化される。',
    relatedIds: ['band-tech-hammering'],
  },
  {
    id: 'band-tech-tapping',
    term: 'タッピング（Tapping）',
    reading: 'たっぴんぐ',
    readingAliases: ['tapping'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '左手だけでなく右手の指も使ってフレット上を叩き、高速な音の連なりを作るギター奏法。',
    windBandAnalogy:
      'ハンマリング／プリングをさらに拡張して、普段は弦を弾く側の手までフレット操作に参加させる特殊奏法。吹奏楽でいえば、片方の手だけで出していた装飾音を両手がけで一気に高速化するような、特殊効果の延長線上にあるテクニックとイメージすると良い。',
    dawUsage:
      '非常に速い連続ノートをレガートでつなぎ、クオンタイズのグリッドより細かい32分〜64分音符で入力する。ギター音源にタッピング専用サンプルがある場合はキースイッチで切り替え、通常ピッキング音と混在させない。',
    relatedIds: ['band-tech-hammering', 'band-tech-pulling'],
  },
  {
    id: 'band-tech-harmonics',
    term: 'ハーモニクス（Natural / Artificial Harmonics, フラジオレット）',
    reading: 'はーもにくす',
    readingAliases: ['harmonics', 'フラジオレット', 'flageolet'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '弦の特定の位置に軽く触れて倍音だけを響かせ、ガラスのような澄んだ高音を出す奏法。',
    windBandAnalogy:
      '弦楽器のハーモニクスは、木管楽器で言う「フラジオレット（倍音奏法）」とほぼ同じ発想。通常の運指とは異なる自然倍音・人工倍音を利用して、本来出にくい高い澄んだ音色を得る点が共通している。',
    dawUsage:
      'ハーモニクス専用のサンプルを持つギター/ベース音源ではキースイッチで音色を切り替える。専用サンプルがない場合は、通常音のベロシティを下げ、EQで低域をカットして倍音成分だけを強調すると近似できる。',
    relatedIds: [],
  },
  {
    id: 'band-tech-tremolo-picking',
    term: 'トレモロピッキング（Tremolo Picking）',
    reading: 'とれもろぴっきんぐ',
    readingAliases: ['tremolo picking'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ピックを高速に上下往復させ、同じ音を連続して鳴らし続けるギター奏法。エフェクトの「トレモロ」とは別物。',
    windBandAnalogy:
      '金管楽器の「同音連打タンギング」を極限まで速くした状態に近い。木管のトリルが2音間の往復であるのに対し、トレモロピッキングは同じ1音を機関銃のように連打し続ける持続・緊張表現である点に注意。',
    dawUsage:
      '同一ノートを16分や32分で連打入力し、ベロシティにわずかな揺らぎ（±5程度）を加えて人間的な粒立ちを出す。既存の「tremolo」（LFOによる音量の揺れエフェクト）とは別概念なので、エフェクトのトレモロと混同しないこと。',
    relatedIds: ['tremolo'],
  },
  {
    id: 'band-tech-alternate-picking',
    term: 'オルタネイトピッキング（Alternate Picking）',
    reading: 'おるたねいとぴっきんぐ',
    readingAliases: ['alternate picking', 'ダウンアップピッキング'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ピックを下（ダウン）と上（アップ）へ交互に動かして弾く、ギター/ベースの基本ピッキング奏法。',
    windBandAnalogy:
      '打楽器のダブルストローク（右・左を交互に振る基礎奏法）と同じ発想。毎回同じ方向に振るのではなく往復運動を利用することで、速いパッセージでも安定して音を出し続けられる基礎テクニック。',
    dawUsage:
      '打ち込み上はダウン/アップの違いが直接音に出るわけではないが、アップピッキングになりやすい拍のウラ側のベロシティをわずかに弱くすると、人間が弾いた時の自然な強弱差に近づく。',
    relatedIds: ['band-tech-double-stroke'],
  },

  // --- ベース奏法 ---
  {
    id: 'band-tech-root-note',
    term: 'ルート弾き（Root Note Playing）',
    reading: 'るーとびき',
    readingAliases: ['root note', 'ルートプレイ'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ベースが各コードの一番低い基準音（ルート音）をそのまま弾き、曲の土台の音程感を支える最も基本的な弾き方。',
    windBandAnalogy:
      'テューバやバスクラリネットが和音の一番下の音（根音）をロングトーンで支え、バンド全体の響きの土台を安定させる役割とまったく同じ。派手な動きはしないが、これが揺れると全体のハーモニーが不安定に聴こえる、最重要の支え役。',
    dawUsage:
      '各小節の頭でコードのルート音をロングトーンまたはリズムパターンで打ち込む。コードトラック（Cubase・Logic Pro・Studio Oneなど）機能を使えば、コード進行を指定するだけでルート音を自動抽出してベースラインの下地を作れる。',
    relatedIds: ['diatonic-chord', 'voicing'],
  },
  {
    id: 'band-tech-slap-bass',
    term: 'スラップ（チョッパー / Slap Bass）',
    reading: 'すらっぷ',
    readingAliases: ['チョッパー', 'slap bass', 'slap'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '親指で弦を叩く（サム）「スラップ」と、指で弦を引っかけて弾き飛ばす「プル」を組み合わせ、パーカッシブで弾ける音を出すベース奏法。',
    windBandAnalogy:
      '打楽器のスラップスティックやリムショットのような、楽器の通常の発音方法とは別にアタック成分を強く前に出す打楽器的奏法に相当する。ベースなのに「弾く」より「叩く」要素が強く、リズム隊の中でパーカッション的な役割を担う点が特殊。',
    dawUsage:
      '「サム（Thumb）」はアタックの強いベロシティ高めのノート、「プル（Pull）」は短くゲートを切った高ベロシティのノートで表現する。スラップ対応のベース音源にはサム/プル専用のキースイッチやアーティキュレーションがあるので、それを優先的に使う。',
    relatedIds: ['band-tech-octave-playing', 'ghost-note'],
  },
  {
    id: 'band-tech-octave-playing',
    term: 'オクターブ奏法（Octave Playing）',
    reading: 'おくたーぶそうほう',
    readingAliases: ['octave playing', 'オクターブ奏法'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '同じフレーズを1オクターブ上（または下）に重ねて弾き、音を太く・目立たせる奏法。',
    windBandAnalogy:
      'バスクラリネットとテューバが同じ旋律をオクターブ違いでユニゾンするような重ね方。1本では薄い音でも、オクターブを重ねることで音域に厚みが出て、フレーズの輪郭がはっきり前に出てくる。',
    dawUsage:
      '同一MIDIノートをコピーしてオクターブ上下にトランスポーズしたトラックを重ねる、またはユニゾン/オクターブ機能付きのベース音源・プラグインを使う。低音と高音のバランスはEQやフェーダーで微調整する。',
    relatedIds: ['unison', 'band-tech-root-note'],
  },
  {
    id: 'band-tech-fingerpicking',
    term: 'フィンガーピッキング（Finger Picking）',
    reading: 'ふぃんがーぴっきんぐ',
    readingAliases: ['finger picking', 'フィンガースタイル'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ピックを使わず指（主に親指と2〜3本の指）で直接弦を弾く、ギター/ベースの柔らかい音色の奏法。',
    windBandAnalogy:
      'サックスのリードを軽く当てるようなソフトなアタックの吹き方に近く、ピック弾き（硬いマウスピースでの強いアタック）に対して、より丸く柔らかい音色になる。同じ楽器でも奏法を変えると音色のキャラクターが大きく変わる好例。',
    dawUsage:
      'フィンガー用の柔らかいアタックを持つサンプルに切り替えるか、ベロシティを全体的に下げてアタックの立ち上がりを緩やかにする。ギター/ベース音源にフィンガー/ピックの切替キースイッチがあれば使用する。',
    relatedIds: ['band-tech-slap-bass'],
  },

  // --- リズムパターン ---
  {
    id: 'band-tech-eight-beat',
    term: '8ビート（Eight Beat）',
    reading: 'えいとびーと',
    readingAliases: ['eight beat', '8beat'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '1拍を8分音符2つで割る基本的なロック/ポップスのリズムパターン。ハイハットが8分で刻まれることが多い。',
    windBandAnalogy:
      '行進曲でスネアが8分音符を一定に刻み続ける基礎的な拍の感じ方に相当する。細かすぎず荒すぎない「歩く速さ」の拍割りで、吹奏楽のマーチのベースとなる拍感と近い体感速度。',
    dawUsage:
      'ドラムトラックでハイハットを8分音符でベタ打ちし、キックとスネアを2・4拍目（バックビート）中心に配置する。このアプリの自動ドラム生成でも「8ビート」系パターンを選ぶとすぐ下地ができる。',
    relatedIds: ['band-tech-sixteen-beat', 'groove'],
  },
  {
    id: 'band-tech-sixteen-beat',
    term: '16ビート（Sixteen Beat）',
    reading: 'じゅうろくびーと',
    readingAliases: ['sixteen beat', '16beat'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '1拍を16分音符4つで細かく割るリズムパターン。ファンクやシティポップなどに多い、より躍動的でグルーヴ感の強い刻み方。',
    windBandAnalogy:
      '8ビートの行進的な歩みに対し、16ビートはパーカッションアンサンブルでコンガやシェイカーが16分の細かいパターンを絶え間なく刻むような、よりダンサブルで滑らかな躍動感に近い。拍の「密度」が2倍になるイメージ。',
    dawUsage:
      'ハイハットを16分音符で打ち込み、オープン/クローズやベロシティの強弱を細かく変化させてグルーヴを作る。キックやスネアも16分グリッドの裏（シンコペーション位置）に配置すると一気に16ビート感が出る。',
    relatedIds: ['band-tech-eight-beat', 'syncopation'],
  },
  {
    id: 'band-tech-four-on-the-floor',
    term: '4つ打ち（Four-on-the-floor、バンド/ロック文脈）',
    reading: 'よつうち',
    readingAliases: ['four-on-the-floor', 'よんつうち'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'バンド/ロックの文脈で、キックドラムを1拍ごとに均等に4回踏み続けるリズムパターン。疾走感や一体感を生む。',
    windBandAnalogy:
      '行進曲でバスドラムが1・2・3・4とすべての拍を均等に踏み続ける土台のイメージ。吹奏楽の大太鼓が拍を外さず刻み続けることで全パートが同じテンポ感を共有できるのと同じ役割を、ロックバンドではキックが担う。',
    dawUsage:
      'キックを1・2・3・4拍目それぞれの頭にベタ打ちし、スネアやハイハットでアクセントを加える。EDMの四つ打び（キック主体で音圧設計も異なる）とは意図が異なるため、バンド曲ではギター/ベースのノリを優先してキックの音量を抑えめにするとバランスが取りやすい。',
    relatedIds: ['band-tech-eight-beat'],
  },
  {
    id: 'band-tech-two-beat',
    term: '2ビート（パンク系疾走リズム）',
    reading: 'つーびーと',
    readingAliases: ['two beat', '2beat'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '1小節に2拍しかないかのように感じる速いテンポのリズムパターン。パンクやハードコアで多用される疾走感の強い刻み方。',
    windBandAnalogy:
      '行進曲を極端に早いテンポで演奏し、本来4拍で感じる部分を2拍でしか数えられないほど前のめりに突っ走るイメージ。指揮者が速いテンポで大きく2つだけ振る「2拍子的指揮」に近い体感で、細かい拍を感じる余裕がないほどのスピード感が特徴。',
    dawUsage:
      'ハイハットやキックを8分音符主体でシンプルに配置し、テンポそのものを180〜220BPM程度まで上げて疾走感を出す。スネアは2拍・4拍のバックビートを強く強調し、フィルは最小限にして勢いを切らさないようにする。',
    relatedIds: ['band-tech-eight-beat', 'bpm'],
  },
  {
    id: 'band-tech-half-time',
    term: 'ハーフタイム（半テン）',
    reading: 'はーふたいむ',
    readingAliases: ['half time', '半テン'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'BPMは変えずに、スネアなどのバックビートを2拍に1回に減らし、実際のテンポの半分であるかのように重く聴かせるリズムの感じ方。',
    windBandAnalogy:
      '指揮者が実際のテンポのまま振り続けているのに、大太鼓だけがその半分の遅さで拍を打ち、全体が重く引き伸ばされたように聴こえる状態に近い。数字としてのテンポ（BPM）は変わらないのに、体感速度だけがゆったりする「錯覚」の一種。',
    dawUsage:
      'BPMはそのままに、スネアのバックビートを通常2拍・4拍にあったものを3拍目の1回だけに減らす。キックのパターンも間引いて音数を減らすことで、同じBPMでも格段に重く遅い感触を作れる。',
    relatedIds: ['band-tech-double-time', 'bpm'],
  },
  {
    id: 'band-tech-double-time',
    term: '倍テン（倍速感）',
    reading: 'ばいてん',
    readingAliases: ['double time', '倍テンポ'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'BPMは変えずに、ドラムや演奏のノリを倍の速さに感じさせるリズムの切り替え方。ハーフタイムの反対。',
    windBandAnalogy:
      '実際のテンポ指示は変わっていないのに、スネアが8分→16分へ細分化されることで、同じ指揮の振り幅のまま急に曲が倍速で走り出したように聴こえる現象。マーチの中間部で急に細かい連打が入り、テンポ感だけが跳ね上がるような効果に近い。',
    dawUsage:
      'BPMの数値は変えず、ハイハットとスネアの打点密度を倍（8分→16分など）に増やして体感速度を上げる。曲のビルドアップやサビ前の転換点でこの手法を使うと、実際にテンポを変えずに盛り上がりを作れる。',
    relatedIds: ['band-tech-half-time', 'bpm'],
  },
  {
    id: 'band-tech-backbeat-skank',
    term: '裏打ち（スカ・レゲエの裏拍アクセント）',
    reading: 'うらうち',
    readingAliases: ['skank', 'オフビートアクセント'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ギターやキーボードが拍の表（ジャストのタイミング）ではなく、拍と拍の間の裏拍だけをあえて強く弾くスカ/レゲエ特有の刻み方。',
    windBandAnalogy:
      '指揮者が振る「表の拍」を休み、その直後の裏拍だけを狙って金管が短く刺すように音を入れる合奏練習に近い。表拍に乗らずあえて裏拍だけを強調することで、独特の浮遊感・軽快さが生まれる。',
    dawUsage:
      'ギター/キーボードのコードを各拍の裏（8分音符のウラ）にのみ短いゲートで配置し、表拍は完全に無音にする。クオンタイズのグリッドをオフビート位置に意識して合わせると打ち込みやすい。',
    relatedIds: ['syncopation'],
  },
  {
    id: 'band-tech-shuffle',
    term: 'シャッフル／ハネ（Swing）',
    reading: 'しゃっふる',
    readingAliases: ['swing', 'ハネ', 'シャッフルビート'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '8分音符を均等ではなく「長・短」の不均等な配分（3連符的な跳ねたノリ）で演奏するリズム感。',
    windBandAnalogy:
      'スウィングジャズの吹奏楽アレンジで「ドゥビドゥビ」と跳ねるように演奏するよう指示される、あの独特なノリと同じもの。楽譜の見た目は普通の8分音符でも、演奏上は長短差をつけて跳ねさせる「暗黙の了解」のリズム変換がシャッフル。',
    dawUsage:
      'お使いのDAWのクオンタイズ機能（例: Cubaseのクオンタイズパネル）で「スウィング」の割合（%）を設定すると、均等な8分音符打ち込みを自動的に跳ねたリズムに変換できる。MIDIエディタで偶数番目の8分音符の開始位置を少し後ろにずらす手打ちでも再現可能。',
    relatedIds: ['quantize', 'groove'],
  },

  // --- ドラム奏法 ---
  {
    id: 'band-tech-rim-shot',
    term: 'リムショット（Rim Shot）',
    reading: 'りむしょっと',
    readingAliases: ['rim shot'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'スネアドラムの皮とリム（縁）を同時に叩き、通常よりパキッと硬く鳴らす強いアクセント奏法。',
    windBandAnalogy:
      'シンバルの通常の合わせ方に対して、わざと「クラッシュ」のように縁を強く当てて鋭いアクセントを作る特殊な鳴らし方の感覚に近い。同じ楽器なのに打点を変えることで音色のキャラクターが全く変わる点が共通している。',
    dawUsage:
      'ドラム音源の中でリムショット専用に割り当てられたMIDIノート（通常スネアとは別のキー）に打ち込む。GM配列では多くの場合「Side Stick」として通常スネアの隣の鍵盤に用意されているので、音源のキーマップを確認する。',
    relatedIds: ['ghost-note'],
  },
  {
    id: 'band-tech-hihat-open-close',
    term: 'ハイハットオープン／クローズ（Hi-hat Open/Close）',
    reading: 'はいはっとおーぷんくろーず',
    readingAliases: ['hi-hat open close', 'オープンハイハット', 'クローズハイハット'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'ドラムのハイハットシンバルを足のペダルで開閉し、「チッ」という閉じた短い音と「シャーン」と開いた長く響く音を使い分ける奏法。',
    windBandAnalogy:
      'サスペンデッドシンバルをミュートして短く止める奏法と、鳴らしたまま伸ばす奏法を使い分ける感覚に近い。同じ楽器の同じ打点でも、ミュートの有無だけで響きの長さと質感が大きく変わる典型例。',
    dawUsage:
      'クローズハイハットとオープンハイハットは別々のMIDIノートに割り当てられているドラム音源が多いので、該当ノートを打ち分ける。足ペダルの開閉を踏襲するキースイッチやCC4（ハイハットコントローラー）を使うと、自然な開閉の連続変化まで再現できる音源もある。',
    relatedIds: ['band-tech-rim-shot'],
  },
  {
    id: 'band-tech-brush-drumming',
    term: 'ブラッシング（Brush Drumming）',
    reading: 'ぶらっしんぐ',
    readingAliases: ['brush drumming', 'ブラシ奏法'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: 'スティックではなく細い金属の束（ブラシ）でスネアをこすったり叩いたりし、柔らかくさらさらした音を出すジャズ系の奏法。',
    windBandAnalogy:
      '同じ太鼓でも、バチを変えるだけで表現がまったく変わる点は、マレットの硬さ（硬質マレット⇔ソフトマレット）を使い分けてティンパニやマリンバの音色を調整する感覚と同じ。ブラシはスティックよりさらに繊細で、擦過音のような柔らかいテクスチャーを作れる。',
    dawUsage:
      'ブラシ専用のサンプルを持つドラム音源（ジャズ系ドラムキット）に切り替えて使用する。専用サンプルがない場合はベロシティを大きく下げ、EQで高域の鋭さを削って擦れたような質感に近づける。',
    relatedIds: ['band-tech-rim-shot'],
  },
  {
    id: 'band-tech-crash-vs-ride',
    term: 'クラッシュ／ライドの使い分け（Crash vs Ride Cymbal）',
    reading: 'くらっしゅらいど',
    readingAliases: ['crash cymbal', 'ride cymbal', 'クラッシュシンバル', 'ライドシンバル'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '盛り上がりの瞬間に1発「ジャーン」と鳴らすクラッシュシンバルと、刻み続けて拍を支えるライドシンバルを目的に応じて使い分けること。',
    windBandAnalogy:
      'クラッシュシンバルは吹奏楽の「シンバル一発！」のアクセント、ライドシンバルはトライアングルやタンバリンが拍を細かく刻み続ける伴奏パートに近い。前者は「瞬間の合図」、後者は「持続する拍の土台」という役割の違いがそのまま対応する。',
    dawUsage:
      'クラッシュはフレーズの頭やセクションの切り替わりなど「一度だけ」のタイミングに単発で配置し、ライドは8分や16分で繰り返し打ち込んで刻みのパートとして使う。両者は別々のMIDIノートに割り当てられているため打ち間違いに注意する。',
    relatedIds: ['band-tech-hihat-open-close'],
  },
  {
    id: 'band-tech-double-stroke',
    term: 'ダブルストローク／パラディドル（基礎スティッキング）',
    reading: 'だぶるすとろーく',
    readingAliases: ['double stroke', 'パラディドル', 'paradiddle'],
    category: 'バンド奏法・リズム',
    genre: ['バンド'],
    shortMeaning: '左右のスティックを「右左右右・左右左左」のように組み合わせて打つ、ドラムの基礎練習（ルーディメンツ）の代表的なパターン。',
    windBandAnalogy:
      '吹奏楽の打楽器パートがシングル・ダブル・パラディドルといったルーディメンツを基礎練習で徹底的に鍛えるのとまったく同じ発想。どんなフィルや速いパッセージも、この基礎スティッキングの組み合わせの延長線上にある。',
    dawUsage:
      '連続する16分音符の中で、裏返るタイミング（左右の切り替わり）にわずかなベロシティ差をつけると、人間が左右の手で叩いた時特有の強弱のムラを再現できる。フィルインのパターン作成時にこの考え方を使うと説得力が増す。',
    relatedIds: ['fill-in', 'band-tech-alternate-picking'],
  },
];
