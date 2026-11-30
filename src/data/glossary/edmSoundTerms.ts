// ============================================================================
// edmSoundTerms.ts
// EDMサウンド・演出カテゴリの用語データ。
// シンセサイズの音色・演出テクニック（スーパーソーやサブベース、ワブルベース、
// フィルタースイープ、ボーカルチョップなど）を、吹奏楽経験者が楽器や合奏の
// 感覚から直感的に理解できるように解説する。
// ============================================================================

import type { GlossaryTerm } from '@/types';

export const EDM_SOUND_TERMS: GlossaryTerm[] = [
  {
    id: 'edm-sound-supersaw',
    term: 'スーパーソー（Supersaw）',
    reading: 'すーぱーそー',
    readingAliases: ['supersaw', 'スーパーソウ'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '複数のソートゥース（ノコギリ波）を少しずつ音程をずらして重ねた、分厚く煌びやかなリード／コード用の音色。トランスやEDMの主旋律・和音でよく使われる。',
    windBandAnalogy:
      'クラリネットセクション8人全員で同じ旋律を吹くとき、全員が完全に同じ音程ではなく、ほんの少しだけ音程がずれて「ユニゾンのうねり」が生まれるのに近い。1人のクラリネットではなく、セクション全体が一斉に鳴ることで生まれる厚みと煌びやかさが、このシンセ1音の中に凝縮されている。',
    dawUsage:
      'HALion SonicのSEプリセット内「Supersaw」系パッチを選ぶか、Retrologueで同じオシレーターを複数デチューンして重ねると同様の音が作れる。',
    relatedIds: ['unison', 'detune', 'edm-sound-lead'],
  },
  {
    id: 'edm-sound-sub-bass',
    term: 'サブベース（Sub Bass）',
    reading: 'さぶべーす',
    readingAliases: ['sub bass', 'サブベース'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '50〜80Hz程度の非常に低い帯域だけで鳴る、倍音をほとんど含まないサイン波中心のベース音。体で感じる低域の土台を作る。',
    windBandAnalogy:
      'チューバの中でも最低音域、しかもマウスピースの振動そのものだけが聞こえるような「倍音のないブーッという土台の響き」に近い。普段のチューバの音色よりさらに芯だけを取り出したイメージで、客席の床を揺らすような低音を担当する。',
    dawUsage:
      'HALion Sonicの「Sine Bass」系パッチを使い、EQで100Hz以下を残して高域をローパスフィルターで削ると作りやすい。',
    relatedIds: ['edm-sound-reese-bass', 'low-high-pass-filter'],
  },
  {
    id: 'edm-sound-reese-bass',
    term: 'リースベース（Reese Bass）',
    reading: 'りーすべーす',
    readingAliases: ['reese bass', 'リースベース'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '2つ以上のオシレーターを大きくデチューンして重ね、うねるような不穏な響きを作るベース音色。ドラムンベースやダブステップで多用される。',
    windBandAnalogy:
      'バスクラリネットとバリトンサックスが同じ低音のロングトーンを吹くときに、わざと音程をわずかにずらして「ウワ〜ン」とビート（干渉）を起こすイメージ。本来は音程を揃えるべきところを意図的にずらし、不穏でうねる響きを作り出す奏法に相当する。',
    dawUsage:
      'Retrologueで2つのオシレーターのPitchを±10〜20セントずらして重ね、LFOでフィルターをゆっくり動かすとリースベースらしくなる。',
    relatedIds: ['edm-sound-sub-bass', 'detune', 'lfo'],
  },
  {
    id: 'edm-sound-wobble-bass',
    term: 'ワブルベース（Wobble Bass）',
    reading: 'わぶるべーす',
    readingAliases: ['wobble bass', 'ワブルベース'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'LFOでフィルターのCutoffを規則的に動かし、「ワウワウ」とうねるように音色が変化し続けるベース。ダブステップの代表的サウンド。',
    windBandAnalogy:
      'トロンボーンのプランジャーミュート（カップを手で開け閉めする奏法）を一定のリズムで「ワウワウワウ」と繰り返すのと同じ原理。手の開閉がフィルターの開閉に、繰り返すリズムがLFOの速さに対応していて、同じ音を保ちながら音色だけが規則的に揺れる。',
    dawUsage:
      'HALion SonicでフィルターのCutoffにLFOをアサインし、LFOのRateをテンポシンク（1/8や1/16）に設定すると機械的なワブルが作れる。',
    relatedIds: ['lfo', 'low-high-pass-filter', 'edm-sound-filter-sweep'],
  },
  {
    id: 'edm-sound-pluck',
    term: 'プラック（Pluck）',
    reading: 'ぷらっく',
    readingAliases: ['pluck', 'プラック音'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '減衰の速いエンベロープで、はじくように短く鳴るシンセ音色。アルペジオやメロディの輪郭をはっきり出すのに使われる。',
    windBandAnalogy:
      'マリンバやシロフォンでマレットで打鍵した瞬間に鳴り、音がすぐに減衰していく「打鍵音」に近い。ロングトーンのように音を伸ばさず、アタックだけがはっきりして余韻は短く切れる点が特徴。',
    dawUsage:
      'HALion SonicのPluckやMarimba系プリセットを使うか、Retrologueでエンベロープのディケイを短く、サステインを0に設定すると自作できる。',
    relatedIds: ['envelope', 'arpeggiator'],
  },
  {
    id: 'edm-sound-pad',
    term: 'パッド（Pad）',
    reading: 'ぱっど',
    readingAliases: ['pad', 'パッド音'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'DTM共通'],
    shortMeaning:
      'アタックが緩やかで、長く伸びる響きを持つ背景用の音色。和音を敷いて曲全体の空気感・雰囲気を支える。',
    windBandAnalogy:
      'ホルンセクションやクラリネットセクションが伴奏として伸ばす「白玉の和音（全音符の持続和音）」そのもの。メロディの前に出ることはなく、曲の下で和声と空気感を支える裏方の役割を担う。',
    dawUsage:
      'HALion SonicのPad/String系プリセットをコードトラック（Cubase・Logic Pro・Studio Oneなど）に割り当て、リバーブのSendを多めにして広がりを出すと自然な背景になる。',
    relatedIds: ['edm-sound-lead', 'voicing'],
  },
  {
    id: 'edm-sound-lead',
    term: 'リード（Lead、シンセリード）',
    reading: 'りーど',
    readingAliases: ['lead', 'シンセリード', 'synth lead'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '曲の主旋律を担う、前に出て目立つように作られたシンセ音色。音量・倍音ともに強く、サビやドロップで主役を張る。',
    windBandAnalogy:
      'コンクールでメロディを担当するトランペットやソプラノサックスのような、客席まで一番通る「主旋律担当パート」に相当する。伴奏陣（パッドやベース）より一段音量と存在感を上げ、聴き手の耳が自然にそこへ向かうように作られている。',
    dawUsage:
      'HALion SonicのLead系プリセットを選び、必要ならコンプレッサーで音を前に押し出し、他トラックより少しレベルを上げてミックスする。',
    relatedIds: ['edm-sound-pad', 'edm-sound-supersaw', 'compressor'],
  },
  {
    id: 'edm-sound-white-noise',
    term: 'ホワイトノイズ（White Noise）',
    reading: 'ほわいとのいず',
    readingAliases: ['white noise', 'ホワイトノイズ'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'DTM共通'],
    shortMeaning:
      '全周波数が均等に混ざった「サー」というノイズ音。シューッという効果音やライザー、シンバルの質感補強などに使われる。',
    windBandAnalogy:
      'サスペンデッドシンバルを弱くロールした時の「シャーッ」というメタリックな摩擦音、あるいはウィンドチャイムの持続的なざわめきに近い。はっきりした音程を持たない点で、他の音程楽器とは別の「質感・空気感」専用パートとして使われる。',
    dawUsage:
      'HALion SonicのNoise系プリセットを使うか、Groove Agentのノイズサンプルにフィルターとフェードインのオートメーションをかけてライザー的に使う。',
    relatedIds: ['edm-sound-reverb-throw', 'edm-riser'],
  },
  {
    id: 'edm-sound-vocal-chop',
    term: 'ボーカルチョップ（Vocal Chop）',
    reading: 'ぼーかるちょっぷ',
    readingAliases: ['vocal chop', 'ボーカルチョップ'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'ボーカルのフレーズを細かく切り分け、リズミカルな断片として並べ直し、楽器的なフレーズとして使うテクニック。',
    windBandAnalogy:
      '合唱の「あ」「い」という単発の発声を、打楽器のように短いリズムパターンとして編集し直すイメージ。歌詞の意味ではなく音の断片そのものをリズム楽器的素材として扱う点が、通常のボーカル使用と大きく異なる。',
    dawUsage:
      'ボーカルサンプルをサンプラートラックに取り込み、ピアノロール（Cubaseでは「キーエディター」）で音高ごとに切り出した断片をステップ入力で打ち込むと作りやすい。',
    relatedIds: ['sampling-rate', 'quantize'],
  },
  {
    id: 'edm-sound-filter-sweep',
    term: 'フィルタースイープ（Filter Sweep、Cutoff操作）',
    reading: 'ふぃるたーすいーぷ',
    readingAliases: ['filter sweep', 'カットオフ操作', 'cutoff sweep'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'DTM共通'],
    shortMeaning:
      'フィルターのCutoff（カットオフ周波数）を手動またはオートメーションで時間をかけて変化させ、音色が開いたり閉じたりする演出。',
    windBandAnalogy:
      'サイレントブラスのミュートを少しずつ外していくように、音がこもった状態から徐々に明るく開けていく（あるいは逆に閉じていく）感覚に近い。音程や音量は変えず、音の「明るさ・こもり方」だけを滑らかに操作する点が特徴。',
    dawUsage:
      'インストゥルメントトラックのCutoffパラメーターにオートメーションを描き込むか、MIDIコントローラーのノブをアサインしてリアルタイムに動かして録音する。',
    relatedIds: ['low-high-pass-filter', 'automation', 'mod-wheel'],
  },
  {
    id: 'edm-sound-reverb-throw',
    term: 'リバーブスロー（Reverb Throw）',
    reading: 'りばーぶすろー',
    readingAliases: ['reverb throw', 'リバーブスロー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'フレーズの語尾や最後の一音だけ、センド量やディケイを一瞬で増やして長い残響を「飛ばす」ように残すテクニック。',
    windBandAnalogy:
      'フレーズの最後の音だけ、指揮者が「残響を聴かせるように」と指示して、あえてホール全体に音を響かせたまま次のフレーズへ移る瞬間に近い。フレーズの大部分は普段通りの響きで、最後の一音だけ特別に長い尾を引かせる演出。',
    dawUsage:
      '最後の音だけ別トラックに複製してリバーブのSendを100%にするか、センドのオートメーションを語尾の直前だけ急激に上げて録音する。',
    relatedIds: ['reverb', 'send', 'automation'],
  },
  {
    id: 'edm-sound-pitch-up-fx',
    term: 'ピッチアップ演出（Pitch Up FX）',
    reading: 'ぴっちあっぷえんしゅつ',
    readingAliases: ['pitch up', 'pitch rise fx', 'ピッチライザー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'ドロップ直前などで、既存の音やフレーズ全体の音程をネタ的・コミカルに一瞬で急上昇させる演出テクニック。曲中で実際の演奏音程を動かす通常のピッチベンドとは目的が異なり、「煽り」「盛り上げ」専用の仕掛けとして使う。',
    windBandAnalogy:
      '指揮者が最後の煽りで「ここは思い切り高く！」と全員にオクターブ上のグリッサンドを要求し、本来の旋律進行とは関係なく観客を煽るためだけに音程を跳ね上げさせる、いわば「演出としての特別指示」に近い。通常の演奏表現ではなく、会場を沸かせるための非日常的な一発ネタの指示と言える。',
    dawUsage:
      'Pitch Shift系プラグイン（VariAudio（Cubase）やPitchCorrect）のパラメーターをオートメーションで数小節かけて一気に半音〜1オクターブ上げるか、該当トラックのTransposeを曲の最後だけ変化させて書き出す。',
    relatedIds: ['pitch-bend', 'edm-predrop', 'edm-drop'],
  },
  {
    id: 'edm-sound-vocoder',
    term: 'ボコーダー（Vocoder）',
    reading: 'ぼこーだー',
    readingAliases: ['vocoder', 'ボコーダー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '人の声の周波数特性をシンセサウンドに適用し、ロボット的・機械的な「喋るシンセ」の音色を作るエフェクト／音色処理。',
    windBandAnalogy:
      '木管楽器奏者がマウスピースの代わりに「声で歌いながら楽器を鳴らす」特殊奏法（ハミングやボーカルユニゾン）に近いイメージで、人の声の輪郭（母音のこもり方）をそのまま楽器の音色に写し取る処理。元の歌詞の抑揚は残るが、音色そのものは完全にシンセに置き換わる。',
    dawUsage:
      'VocoderプラグインにボーカルトラックをモジュレーターとしてSendし、キャリアにシンセパッドを指定して鍵盤で和音を弾くと声でシンセを歌わせられる。',
    relatedIds: ['edm-sound-talkbox', 'edm-sound-vocal-chop'],
  },
  {
    id: 'edm-sound-trance-gate',
    term: 'トランスゲート（Trance Gate）',
    reading: 'とらんすげーと',
    readingAliases: ['trance gate', 'ゲートシンセ', 'gate effect'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'パッドなど伸ばした音にリズミカルなゲート（オン・オフ）をかけ、一定間隔で音を切ることで刻んだようなリズムを作るエフェクト。',
    windBandAnalogy:
      'ロングトーンを吹いている木管奏者の音を、指揮者が16分音符のタイミングで「ハイ、ハイ、ハイ」と手で区切って瞬間的に音量を落とさせるイメージ。実際の運指やブレスは変えず、音の出入りだけを外部から機械的にオン・オフしてリズムを生み出す。',
    dawUsage:
      'HALion SonicのStepModやGate系プラグインでパッドトラックに16分音符のオン・オフパターンを設定すると、刻んだようなトランスパッドが作れる。',
    relatedIds: ['edm-sound-pad', 'sidechain', 'lfo'],
  },
  {
    id: 'edm-sound-formant-shift',
    term: 'フォルマントシフト（Formant Shift）',
    reading: 'ふぉるまんとしふと',
    readingAliases: ['formant shift', 'フォルマントシフト'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '声の音程はそのまま保ちながら、声質（こもり方・響き方の特徴）だけを変化させて別人のような、あるいは非人間的な声色に加工する処理。',
    windBandAnalogy:
      'サックスの運指（音程）は同じままで、マウスピースやリードだけ別の種類に変えて音色の「こもり方・明るさ」だけが変わる感覚に近い。音の高さ（ピッチ）と音色の質感（フォルマント）が別々に操作できる点が通常のピッチ変更と異なる。',
    dawUsage:
      'VariAudio（Cubase）やPitchCorrectのフォルマットパラメーターを音程とは別に動かし、声を低く太く、または高く小さく聞こえるように加工する。',
    relatedIds: ['edm-sound-vocoder', 'pitch-bend'],
  },
  {
    id: 'edm-sound-glitch-stutter',
    term: 'グリッチ・スタッター編集（Glitch / Stutter Edit）',
    reading: 'ぐりっちすたったーへんしゅう',
    readingAliases: ['glitch edit', 'stutter edit', 'グリッチエフェクト'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '短いフレーズや1音を高速に繰り返したり断片的に途切れさせたりして、機械的でノイジーな崩れた質感を作る編集テクニック。',
    windBandAnalogy:
      '同じ音を舌を使って超高速にタンギングで「タタタタタタ」と連打するマルカートの誇張版のようなイメージ。通常のタンギングより不規則かつ機械的に途切れ、意図的に演奏の「崩れ」を作り出す点が特徴。',
    dawUsage:
      'オーディオイベントをハサミツールで細かく分割し、一部をループ化・逆再生・無音化して不規則に並べ替えると作れる。専用プラグイン（Glitch系）があればより簡単に再現できる。',
    relatedIds: ['quantize', 'bounce'],
  },
  {
    id: 'edm-sound-granular-synthesis',
    term: 'グラニュラーシンセシス（Granular Synthesis）',
    reading: 'ぐらにゅらーしんせしす',
    readingAliases: ['granular synthesis', 'グラニュラー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '音を極小の粒（グレイン）単位に分解し、それらを再配置・重ね合わせることで元の音とは全く違う質感のテクスチャーを作る合成方法。',
    windBandAnalogy:
      '1本の長い音を、極小の「息の粒」の集合として捉え、その粒の密度や並べ方を変えることで、同じ音源からまったく違う質感の響きを作り出すイメージ。たとえば伸ばした1音をスローモーションで引き延ばし、粒の隙間を自由に調整するような、通常の演奏では不可能な加工。',
    dawUsage:
      'PadShopなどのグラニュラー系シンセにオーディオサンプルを読み込み、Grain Size・Densityパラメーターを調整して独特の浮遊するパッド音を作る。',
    relatedIds: ['edm-sound-pad', 'sampling-rate'],
  },
  {
    id: 'edm-sound-fm-synthesis',
    term: 'FM音源（FM Synthesis）',
    reading: 'えふえむおんげん',
    readingAliases: ['fm synthesis', 'エフエムシンセシス'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'DTM共通'],
    shortMeaning:
      'あるオシレーター（モジュレーター）の周波数で別のオシレーター（キャリア）を変調し、倍音を多く含む金属的・ベル的な複雑な音色を作る合成方式。',
    windBandAnalogy:
      'チューブラーベルやクロタルのような倍音がキラキラと複雑に絡み合う金属的な響きを、2つの音源の掛け合わせだけで人工的に作り出すイメージ。1本の管楽器の自然な倍音列とは異なり、2つの波形を掛け合わせることで予測しづらい複雑な倍音構造が生まれる。',
    dawUsage:
      'HALion Sonicの「FM」カテゴリのプリセット（ベル系・エレピ系）を試奏し、モジュレーター側のRatioを変えて音色変化を確認するとFM音源の感覚がつかみやすい。',
    relatedIds: ['edm-sound-pluck'],
  },
  {
    id: 'edm-sound-bitcrusher',
    term: 'ビットクラッシャー（Bitcrusher）',
    reading: 'びっとくらっしゃー',
    readingAliases: ['bitcrusher', 'ビットクラッシャー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'DTM共通'],
    shortMeaning:
      '音のビット数やサンプルレートを意図的に粗く落とし、ザラザラ・デジタルノイズ的な質感を加えるエフェクト。レトロゲーム的・荒れた音作りに使われる。',
    windBandAnalogy:
      '古い屋外スピーカーやAM放送のラジオを通した時のような、わざと粗く割れた音質に変換するイメージ。音程やリズムは変えず、音の「解像度」だけを粗くして、あえてローファイで荒れた質感を加える処理。',
    dawUsage:
      'お使いのDAW付属のディストーション系・ビットクラッシャー系プラグイン（例: CubaseのDistortionカテゴリやSpecial DJ-FX）をインサートし、Bit DepthとSample Rate Reductionを下げるとデジタル的な荒れた質感になる。',
    relatedIds: ['bit-depth', 'saturation-distortion'],
  },
  {
    id: 'edm-sound-talkbox',
    term: 'トークボックス（Talkbox）',
    reading: 'とーくぼっくす',
    readingAliases: ['talkbox', 'トークボックス'],
    category: 'EDMサウンド・演出',
    genre: ['EDM', 'バンド'],
    shortMeaning:
      'シンセやギターの音をチューブ経由で口の中に送り、口の形（母音）で音色を変化させながら「喋っているような」演奏をする機材・奏法。',
    windBandAnalogy:
      'トランペットのミュート（カップミュートやハットミュート）を演奏中に細かく動かして「ワウワウ、ワーオワーオ」と喋るような音色変化を作る奏法に近い。手やミュートで作る音色変化を、トークボックスでは口の形（母音の作り方）で代わりに行っている。',
    dawUsage:
      'Vocoderプラグインで代用し、モジュレーターにマイク入力（または録音済みボーカル）、キャリアにシンセリードを指定すると近い質感が再現できる。',
    relatedIds: ['edm-sound-vocoder', 'edm-sound-formant-shift'],
  },
  {
    id: 'edm-sound-snare-up',
    term: 'ドロップ前の単発スネア（Snare-up）',
    reading: 'すねあっぷ',
    readingAliases: ['snare up', 'スネアアップ'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      'Build-upの最後、ドロップに入る直前の1拍に置かれる、強く短い単発のスネア（またはクラップ）。ブレイクの瞬間を強調する一打。',
    windBandAnalogy:
      '指揮者が最後のフェルマータの直後、全休符を挟んで次の一打を「ここで決める！」と強調するキメの一打に相当する。それまでの連打的な盛り上げ（スネアロール）とは違い、1発だけ単独で鳴らして「ここからが本番」という境界線をはっきり示す役割を持つ。',
    dawUsage:
      'Build-up最後の拍にスネアまたはクラップを1発だけ配置し、ベロシティを最大にしてコンプレッサーでアタックを強調すると効果的なキメになる。',
    relatedIds: ['edm-snare-roll', 'edm-buildup', 'edm-drop'],
  },
  {
    id: 'edm-sound-lead-sub-layering',
    term: 'リード＋サブのレイヤリング（Layering a Lead with Sub）',
    reading: 'りーどさぶれいやりんぐ',
    readingAliases: ['lead sub layering', 'サブレイヤー'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning:
      '同じ旋律・同じタイミングで、別トラックに1オクターブ下げたサブベース的な音色を重ね、リードの存在感と低域の厚みを同時に強化する音作りの手法。1音色内で複数オシレーターを重ねるユニゾンとは異なり、別の役割を持つ2つの音色トラックを別々に重ねる点が特徴。',
    windBandAnalogy:
      'メロディを吹くトランペットに対して、オクターブ下でユーフォニアムが同じ旋律をそっと重ねて厚みと低音の支えを加える「オクターブ重ね」の編曲手法に近い。主役（トランペット＝リード）はそのままに、別の楽器（ユーフォニアム＝サブ）が1オクターブ下で輪郭を支える構造。',
    dawUsage:
      '同じMIDIフレーズを複製したトラックの音程をオクターブ下げ、サブベース系の音色に差し替えて元のリードトラックと同時再生し、ミックスで低域と高域の量感を別々に調整する。',
    relatedIds: ['unison', 'edm-sound-lead', 'edm-sound-sub-bass'],
  },
];
