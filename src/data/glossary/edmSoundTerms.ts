// ============================================================================
// edmSoundTerms.ts
// EDMサウンド・演出カテゴリの用語データ。
// シンセサイズの音色・演出テクニック（スーパーソーやサブベース、ワブルベース、
// フィルタースイープ、ボーカルチョップなど）を、DTM初心者でも
// 日常的な感覚から直感的に理解できるように解説する。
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
    plainExplanation:
      '大勢の人が同じ音を一緒に出そうとしても、全員が完全に同じ音程にはならず、ほんの少しずれることで音に厚みと輪が加わる現象に近い。1人だけの音ではなく、大勢が同時に重なることで生まれる分厚く煌びやかな響きが、このシンセ1音の中に凝縮されている。',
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
    plainExplanation:
      '大きなスピーカーのすぐ近くで感じるような、体にズンと響く低い「ブーン」という音の芯だけを取り出したイメージに近い。飾りのない純粋な低音として、床を揺らすように曲全体を下から支える土台になる。',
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
    plainExplanation:
      '2つの似たような低い音を、わざとわずかに音程をずらして重ね、「ウワ〜ン」とうなるような干渉（ビート）を起こすイメージ。本来はぴったり合わせるべき音程を意図的にずらすことで、不穏でうねる響きを作り出す手法に相当する。',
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
    plainExplanation:
      '手で口や耳を一定のリズムで塞いだり開けたりして、「ワウワウワウ」と音をこもらせたり開けたりするのと同じ原理。開け閉めの動きがフィルターの開閉に、繰り返すリズムがLFOの速さに対応していて、同じ音の高さを保ちながら音色だけが規則的に揺れる。',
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
    plainExplanation:
      'ゴムを指で弾いた瞬間だけ「ピン」と鳴って、すぐに音が消えていく感覚に近い。音を長く伸ばさず、鳴り始めの一瞬だけがはっきりして、余韻は短く切れる点が特徴。',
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
    plainExplanation:
      '部屋の奥でずっと流れているBGMのように、長く伸びて背景をやさしく満たす響きそのもの。メロディの前に出ることはなく、曲の下で和音と空気感を支える裏方の役割を担う。',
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
    plainExplanation:
      '大勢の中で一番前に立ち、みんなの視線（耳）を集める主役に相当する。伴奏役（パッドやベース）より一段音量と存在感を上げ、聴き手の耳が自然にそこへ向かうように作られている。',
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
    plainExplanation:
      'ラジオの電波が合っていない時の「サー」という音や、強い風が吹くときの空気の音のように、はっきりした音の高さを持たないざらついた音に近い。メロディや和音を奏でる音とは別の、「質感・空気感」専用の音として使われる。',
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
    plainExplanation:
      '話し声や歌声の断片を細かく切り分け、パズルのピースのように短いリズムパターンとして並べ直すイメージ。言葉の意味ではなく、音の断片そのものをリズムの素材として扱う点が、通常の歌の使い方と大きく異なる。',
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
    plainExplanation:
      '手で耳を塞いだ状態から少しずつ手を離していくように、音がこもった状態から徐々に明るく開けていく（あるいは逆に閉じていく）感覚に近い。音の高さや大きさは変えず、音の「明るさ・こもり方」だけを滑らかに操作する点が特徴。',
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
    plainExplanation:
      'フレーズの最後の一音だけ、トンネルの中で叫んだときのように普段より長く響かせたまま次のフレーズへ移る瞬間に近い。フレーズの大部分は普段通りの響きで、最後の一音だけ特別に長い尾を引かせる演出。',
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
    plainExplanation:
      'ドロップ直前だけ、サイレンの音が一気に高くなっていくように、音程をコミカルに跳ね上げて盛り上げるための演出に近い。通常の演奏表現ではなく、会場やリスナーを煽るための非日常的な一発ネタの仕掛けと言える。',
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
    plainExplanation:
      '人の声の輪郭（母音のこもり方）をそのままシンセの音に写し取り、まるでロボットが喋っているような音色に変える処理に近いイメージ。元の声の抑揚は残るが、音色そのものは完全にシンセの音に置き換わる。',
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
    plainExplanation:
      '伸ばしている音を、電気のスイッチを一定のリズムで「パチ、パチ、パチ」と点けたり消したりするように、外から機械的に区切ってリズムを生み出すエフェクト。元の音自体は変えず、音の出入りだけを一定間隔でオン・オフする点が特徴。',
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
    plainExplanation:
      '音の高さ（ピッチ）は変えずに、声の質感（こもり方・響き方の特徴）だけを変えて、別人のような声に加工するイメージに近い。音の高さと声の質感を別々に操作できる点が、通常のピッチ変更と異なる。',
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
    plainExplanation:
      '同じ音を機械的に「タタタタタタ」と超高速に繰り返したり、途中で途切れさせたりして、あえて「崩れた」ような質感を作り出す編集テクニック。規則的な繰り返しというより、不規則かつ機械的に途切れる点が特徴。',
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
    plainExplanation:
      '1つの長い音を、極小の「粒」の集合として捉え、その粒の密度や並べ方を変えることで、同じ音源からまったく違う質感の響きを作り出すイメージ。たとえば伸ばした1音をスローモーションで引き延ばし、粒の隙間を自由に調整するような、通常では不可能な加工。',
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
    plainExplanation:
      '金属の缶やフォークを机に当てたときのような、キラキラと複雑に絡み合う金属的な響きを、2つの音源の掛け合わせだけで人工的に作り出すイメージ。単純な1つの音の自然な響きとは異なり、2つの波形を掛け合わせることで予測しづらい複雑な倍音構造が生まれる。',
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
    plainExplanation:
      '古い屋外スピーカーやAM放送のラジオを通した時のような、わざと粗く割れた音質に変換するイメージ。音の高さやリズムは変えず、音の「解像度」だけを粗くして、あえてローファイで荒れた質感を加える処理。',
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
    plainExplanation:
      '話すときに口の形で音がいろいろに変化するのと同じように、口の形（母音の作り方）を変えることで音色を「ワウワウ、ワーオワーオ」と喋るように変化させる奏法に近い。手やペダルで作る音色変化を、トークボックスでは口の形で代わりに行っている。',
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
    plainExplanation:
      '連続した盛り上げの後、一瞬の静寂を挟んでから「ここで決める！」と強調する、キメの一打に相当する。それまでの連打的な盛り上げ（スネアロール）とは違い、1発だけ単独で鳴らして「ここからが本番」という境界線をはっきり示す役割を持つ。',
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
    plainExplanation:
      'メインの旋律に対して、もう一人が1オクターブ下で同じ旋律をそっと重ねて厚みと低音の支えを加える「オクターブ重ね」の編曲手法に近い。主役（リード）はそのままに、もう一つの音（サブ）が1オクターブ下で輪郭を支える構造。',
    dawUsage:
      '同じMIDIフレーズを複製したトラックの音程をオクターブ下げ、サブベース系の音色に差し替えて元のリードトラックと同時再生し、ミックスで低域と高域の量感を別々に調整する。',
    relatedIds: ['unison', 'edm-sound-lead', 'edm-sound-sub-bass'],
  },
];
