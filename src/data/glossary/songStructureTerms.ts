// ============================================================================
// songStructureTerms.ts（pronpt03.md セクション2-A/B）
// EDMの曲構成・展開 ＋ バンド・ポップスの曲構成・展開 の用語データ。
// 「バンド構成 vs EDM構成」比較マップ（StructureComparisonMap.tsx）から
// IDで直接参照されるため、ここでのid変更は同コンポーネントの対応表も
// あわせて更新すること。
// ============================================================================

import type { GlossaryTerm } from '@/types';

export const SONG_STRUCTURE_TERMS: GlossaryTerm[] = [
  // --- EDMの曲構成・展開 ---
  {
    id: 'edm-dj-intro',
    term: 'DJイントロ（ビート出し）',
    reading: 'でぃーじぇいいんとろ',
    readingAliases: ['びーとだし', 'intro'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: '曲の冒頭でドラムやパーカッションだけを先に出し、他の曲とDJミックスでつなぎやすくする導入部。',
    plainExplanation:
      '何かを始める前に、まず手拍子やリズムだけで「いまからこのテンポで始まりますよ」と伝える前振りのようなもの。まだメロディは鳴らさず、まずテンポと拍の軸だけを聴かせて場を整える役割。',
    dawUsage:
      'ドラムトラックのみを8〜16小節ループさせて配置し、他パートは空にしておく。ここにローパスフィルターのオートメーションを薄くかけておくと、次のBreakdownへの移行も滑らかになる。',
    relatedIds: ['edm-breakdown', 'edm-dj-outro'],
  },
  {
    id: 'edm-breakdown',
    term: 'Breakdown（ブレイクダウン）',
    reading: 'ぶれいくだうん',
    readingAliases: ['breakdown'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'ドロップの後や合間に置かれる、ビートを抜いてメロディや雰囲気を聴かせる静かなパート。',
    plainExplanation:
      '盛り上がった場面からあえて音数を減らし、いったん落ち着いた雰囲気に切り替える場面転換のようなもの。賑やかさからあえて音数を落とし、聴き手の耳を休ませてから次の盛り上がりに備える区間。',
    dawUsage:
      'キックやスネアを抜き、パッドやリードのみを鳴らす。リバーブのセンド量を上げて空間を広げると、直前のDropとの対比がはっきり出る。',
    relatedIds: ['edm-drop', 'edm-buildup'],
  },
  {
    id: 'edm-buildup',
    term: 'Build-up（ビルドアップ）',
    reading: 'びるどあっぷ',
    readingAliases: ['build-up', 'ビルドアップ'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'Breakdownの静けさからDropへ向けて、音数・音圧・緊張感をじわじわと高めていく展開部分。',
    plainExplanation:
      'ジェットコースターが出発前にゆっくり坂を登っていくときのような、期待感がじわじわと高まっていく感覚に近い。音の数や音量を少しずつ増やしていき、全体の緊張感を高めていくイメージ。',
    dawUsage:
      'このアプリの「ドラムを生成する」で得られるBuild-up専用のスネアロール（段階的に細分化し最後の1拍で止まる）を使うと、手打ちせずに盛り上げを作れる。フィルターのCutoffを徐々に開くオートメーションも併用すると効果的。',
    relatedIds: ['edm-drop', 'edm-snare-roll', 'edm-riser'],
  },
  {
    id: 'edm-predrop',
    term: 'Pre-drop（プレドロップ）',
    reading: 'ぷれどろっぷ',
    readingAliases: ['pre-drop'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'Build-upの最後、Dropに入る直前のごく短い無音・決めフレーズの瞬間。',
    plainExplanation:
      '何かが起こる直前、みんなが一瞬息を止めて身構える「静寂の一瞬」のようなもの。曲中で最も緊張感が高まる瞬間で、次の一拍をじっと待ち構えているイメージ。',
    dawUsage:
      'Dropの1拍前（または半拍前）だけ全トラックを無音にする、もしくはインパクト音（Impact）1発だけを残す。短すぎると気づかれないため、最低でも8分音符〜1拍分は確保する。',
    relatedIds: ['edm-drop', 'edm-impact', 'edm-buildup'],
  },
  {
    id: 'edm-drop',
    term: 'Drop（ドロップ）',
    reading: 'どろっぷ',
    readingAliases: ['drop'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'Build-upで溜めたエネルギーを一気に解放する、曲中で最もビートとベースが強く鳴るクライマックス区間。',
    plainExplanation:
      'ずっと溜めてきたエネルギーを一気に解放する、花火が開く瞬間のような爽快な盛り上がり。歌ものの曲における「サビ」の役割に最も近いが、主役は歌ではなくビートとベースである点が異なる。',
    dawUsage:
      '「ドラムを生成する」で四つ打ち＋フィルインを選び、ベースラインも生成して重ねる。コード伴奏はこのアプリの「もっとおしゃれにする」で彩りを加えると厚みが出る。',
    relatedIds: ['edm-buildup', 'edm-predrop', 'edm-chorus-vs-drop'],
  },
  {
    id: 'edm-fake-drop',
    term: 'Fake Drop（フェイクドロップ）',
    reading: 'ふぇいくどろっぷ',
    readingAliases: ['fake drop', '偽ドロップ'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'Build-upで煽るだけ煽っておきながら、予想されたDropをあえて外して裏切る展開テクニック。',
    plainExplanation:
      '期待を思いっきり高めておいて、肝心なところで予想と違う方向にかわす「肩透かし」のようなもの。聴き手の予想を裏切ることで強い印象を残す仕掛け。',
    dawUsage:
      '通常のDropの位置に、あえて静かなBreakdownやボーカルのみのパートを配置する。その数小節後に本物のDropを置くと驚きの効果が倍増する。',
    relatedIds: ['edm-drop', 'edm-anti-drop'],
  },
  {
    id: 'edm-anti-drop',
    term: 'Anti-drop（アンチドロップ）',
    reading: 'あんちどろっぷ',
    readingAliases: ['anti-drop'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: '盛り上げた直後のDropであえて音数を抜き、密度ではなく「間」で聴かせる変化球的な展開。',
    plainExplanation:
      '大人数の盛り上がりを期待させておいて、実際には一人だけが静かに残るような演出に近い。音量ではなく音の「隙間」で聴き手を引き込む手法。',
    dawUsage:
      'Drop位置でキックとベースだけを残し、通常入れるはずのコード伴奏やリードを間引く。ミュートオートメーションで意図的にトラック数を絞ると作りやすい。',
    relatedIds: ['edm-drop', 'edm-fake-drop'],
  },
  {
    id: 'edm-riser',
    term: 'Riser（ライザー・上昇音）',
    reading: 'らいざー',
    readingAliases: ['riser', '上昇音'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning: 'Build-up中に鳴らす、音程や音量が右肩上がりに上昇し続ける効果音。期待感を煽る。',
    plainExplanation:
      'サイレンの音がどんどん高くなっていくときのような、音程や音量が右肩上がりに上昇していく感覚。期待感や緊張感をじわじわと高めていく効果がある。',
    dawUsage:
      'HALion SonicのSEカテゴリにある「Riser」「Uplifter」系プリセットを探すか、ノイズシンセのピッチを小節末に向けて上昇させるオートメーションを書く。',
    relatedIds: ['edm-buildup', 'edm-sweep', 'edm-impact'],
  },
  {
    id: 'edm-sweep',
    term: 'Sweep（スウィープ）',
    reading: 'すうぃーぷ',
    readingAliases: ['sweep'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning: 'ノイズやパッドのフィルターを時間をかけて開閉し、「シュー」という音の変化でセクションの切り替わりを演出する効果音。',
    plainExplanation:
      'ラジオのチューニングを回して少しずつ音質が変わっていくときのような、「シュー」という音の明るさ・こもり具合が徐々に変化していくイメージ。',
    dawUsage:
      'ホワイトノイズトラックにローパスフィルターを挿し、Cutoffを小節末に向けて開くオートメーションを書く。Build-upの最後やセクションの切れ目に1〜2小節だけ使うと効果的。',
    relatedIds: ['edm-riser', 'edm-transition'],
  },
  {
    id: 'edm-downlifter',
    term: 'Downlifter（ダウンリフター・下降音）',
    reading: 'だうんりふたー',
    readingAliases: ['downlifter', '下降音'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning: 'Dropの直後やセクションの変わり目で、音程や音量が下降していく効果音。着地・脱力の合図になる。',
    plainExplanation:
      '大きな音を出した後、その余韻がすぅっと下がりながら静まっていく感覚に近い。「上がる」Riserとは逆に、緊張から解放へ向かう下降の演出。',
    dawUsage:
      'Riserと逆方向のピッチオートメーション（下降）を書いたシンセ、またはSEプリセットの「Downlifter」「Fall」系を探して使う。Drop開始直後の1拍目にかぶせると違和感なく使える。',
    relatedIds: ['edm-riser', 'edm-drop'],
  },
  {
    id: 'edm-impact',
    term: 'Impact（インパクト・着地音）',
    reading: 'いんぱくと',
    readingAliases: ['impact'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning: 'Dropの1拍目など、区切りの瞬間に1発だけ鳴らす重く広がりのある着地音。',
    plainExplanation:
      '太鼓を思い切り一発叩いたときの「ドン」という一撃のような、重く広がりのある音。曲の区切りを体で感じさせる、瞬間的だが印象の強い一音。',
    dawUsage:
      'HALion SonicのSEカテゴリから「Impact」「Hit」系の音を探し、Dropやセクション頭の1拍目だけに配置する。リバーブを長めにかけると余韻が広がる。',
    relatedIds: ['edm-drop', 'edm-predrop'],
  },
  {
    id: 'edm-snare-roll',
    term: 'スネアロール（EDMの段階的細分化）',
    reading: 'すねあろーる',
    readingAliases: ['snare roll'],
    category: 'EDMサウンド・演出',
    genre: ['EDM'],
    shortMeaning: 'Build-up中にスネアの連打を4分→8分→16分と徐々に細かくしていき、緊張感を高めるドラムテクニック。',
    plainExplanation:
      '太鼓の連打が、ゆっくりの刻みから次第に細かく速い刻みへと変わっていき、盛り上がりの頂点へ向かっていくイメージそのもの。',
    dawUsage:
      'このアプリのBuild-upセクションでは「ドラムを生成する」実行時に自動でこの段階的スネアロールが割り当てられる。手動で調整したい場合はピアノロールでスネアのノート間隔を小節が進むごとに半分にしていく。',
    relatedIds: ['edm-buildup', 'fill-in'],
  },
  {
    id: 'edm-transition',
    term: 'Transition（トランジション）',
    reading: 'とらんじしょん',
    readingAliases: ['transition', 'つなぎ'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: 'セクションとセクションの間を滑らかに、または印象的につなぐための短い演出区間・テクニックの総称。',
    plainExplanation:
      '映画やドラマでシーンが切り替わるときの、場面転換の効果音のようなもの。間の取り方やテンポ・強弱の変化で、聴き手に「場面が変わった」と感じさせる橋渡しの部分。',
    dawUsage:
      'Riser・Sweep・Downlifter・Impactなどの演出音を単独または組み合わせて、セクション切り替えの1〜2小節に配置する。フィルターオートメーションを併用すると自然に馴染む。',
    relatedIds: ['edm-riser', 'edm-sweep', 'edm-downlifter'],
  },
  {
    id: 'edm-dj-outro',
    term: 'DJアウトロ',
    reading: 'でぃーじぇいあうとろ',
    readingAliases: ['dj outro', 'アウトロ'],
    category: '曲構成・展開',
    genre: ['EDM'],
    shortMeaning: '曲の最後でメロディやベースを先に抜き、ドラムだけを残してDJミックスで次の曲へつなぎやすくする終盤部。',
    plainExplanation:
      'イベントの終わりに、メインの演出が先に終わってBGMだけがしばらく流れ続けるような終わり方に近い。メロディが先に止み、リズムだけが残ってそのまま自然にフェードしていくイメージ。',
    dawUsage:
      '曲の最後の8〜16小節でコード伴奏・リードを先にミュートし、ドラムパターンのみをループさせてから音量オートメーションでフェードアウトさせる。',
    relatedIds: ['edm-dj-intro'],
  },
  {
    id: 'edm-chorus-vs-drop',
    term: 'サビとDropの違い',
    reading: 'さびとどろっぷのちがい',
    readingAliases: ['chorus vs drop'],
    category: '曲構成・展開',
    genre: ['EDM', 'バンド'],
    shortMeaning:
      'どちらも曲の最高潮だが、サビは「歌（メロディ）」が主役、Dropは「ビートとベース」が主役という違いがある。',
    plainExplanation:
      'サビは歌い手が主役になって盛り上がるクライマックス、Dropは逆に歌が退いてリズムとベースが主役になって盛り上がるクライマックス、という役割分担の違いに近い。',
    dawUsage:
      '歌ものを作る場合はサビでメロディ・コードを目立たせ、EDM色を出したい場合はDropでドラム・ベースの音量とキレを優先してミックスする、という判断の分かれ道になる。',
    relatedIds: ['edm-drop', 'band-sabi'],
  },

  // --- バンド・ポップス・アニソンの曲構成・展開 ---
  {
    id: 'band-intro',
    term: 'イントロ（バンド）',
    reading: 'いんとろ',
    readingAliases: ['intro'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '曲の冒頭、歌が始まる前に楽器だけで世界観やテンポ・キーを提示する導入部。',
    plainExplanation:
      '映画の冒頭、主人公が登場する前に流れる場面説明のシーンのようなもの。歌が入る前に楽器だけで曲の雰囲気やテンポ・キーを先に提示する部分。',
    dawUsage:
      '伴奏パターンは「whole-note-pad」など音数の少ないものを選び、メロディトラックは空にしておく。印象的なリフを置くとイントロだけで曲の個性が伝わる。',
    relatedIds: ['band-a-melo', 'edm-dj-intro'],
  },
  {
    id: 'band-a-melo',
    term: 'Aメロ（Verse）',
    reading: 'えーめろ',
    readingAliases: ['verse', 'あめろ'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '歌が始まる最初のパート。物語の導入にあたり、サビに比べて音量・密度を抑えて歌詞を聴かせる。',
    plainExplanation:
      '物語の始まりで、まずは落ち着いたトーンで状況を説明するシーンのようなもの。周りの伴奏も控えめにして、メロディがはっきり聴こえるようにする役割分担。',
    dawUsage:
      'ユーザーが選んだ伴奏パターンをそのまま使い、ドラムやベースは控えめな音数に留める。次のBメロ・サビとの対比を作るため、あえて音数を増やしすぎないのがコツ。',
    relatedIds: ['band-b-melo', 'band-sabi'],
  },
  {
    id: 'band-b-melo',
    term: 'Bメロ（Pre-Chorus）',
    reading: 'びーめろ',
    readingAliases: ['pre-chorus'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: 'Aメロとサビの間をつなぎ、サビへ向けて徐々に盛り上げていく展開部分。',
    plainExplanation:
      '物語が盛り上がる直前、少しずつテンションが高まっていく「つなぎの場面」のようなもの。音量・音域・和声の緊張感を徐々に上げていく展開で、EDMのBuild-upに最も近いバンドの構成要素。',
    dawUsage:
      'ドラムのハイハットを開き気味にする、コード伴奏の音数を増やす、などでサビへ向けた高まりを作る。転調やテンションコードを挟むと盛り上がりがさらに強まる。',
    relatedIds: ['band-a-melo', 'band-sabi', 'edm-buildup'],
  },
  {
    id: 'band-sabi',
    term: 'サビ（Chorus）',
    reading: 'さび',
    readingAliases: ['chorus'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '曲の中で最も盛り上がり、メロディが最も印象的に歌われる、いわば曲の顔となる部分。',
    plainExplanation:
      '物語でいちばん感動的な、主人公が最も輝く見せ場のシーンのようなもの。すべての音が一体となって主役のメロディを盛り上げる、曲中で最も聴かせどころの場面。',
    dawUsage:
      'このアプリでは自動的に「もっとおしゃれにする」相当の彩りが加わったコード進行が使われる。伴奏パターンも刻み系（bridge-mute-comping）になり、音の密度が上がる。',
    relatedIds: ['band-b-melo', 'band-ochi-sabi', 'band-ras-sabi', 'edm-drop', 'edm-chorus-vs-drop'],
  },
  {
    id: 'band-c-melo',
    term: 'Cメロ（Bridge）',
    reading: 'しーめろ',
    readingAliases: ['bridge'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '2番サビの後などに挿入される、それまでと違う旋律・和声で曲に変化をつける展開部分。',
    plainExplanation:
      '物語の途中で、一度まったく違う場所やエピソードに場面が切り替わる展開のようなもの。聴き手を一度違う景色に連れて行ってから、また本編に戻ってくる役割。',
    dawUsage:
      '転調（半音〜全音上げ）やテンポの微調整、普段使わない楽器音を入れるなどで雰囲気をガラッと変える。次のラスサビへの橋渡しとして使うことが多い。',
    relatedIds: ['band-key-change', 'band-ras-sabi'],
  },
  {
    id: 'band-d-melo',
    term: 'Dメロ',
    reading: 'でぃーめろ',
    readingAliases: ['d melo'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: 'Cメロよりもさらに追加で挿入される、曲終盤の特別な展開パート（楽曲によっては存在しない）。',
    plainExplanation:
      '長編の物語で、本筋とは別にもう一つ独立したエピソードを挟む追加シーンのようなもの。すべての曲に必要なわけではなく、ここぞという大曲にのみ使われる。',
    dawUsage:
      '多用すると冗長になりやすいため、ここでしか聴けない楽器音や転調など「特別感」を明確に出す場合にのみ使う。',
    relatedIds: ['band-c-melo'],
  },
  {
    id: 'band-ochi-sabi',
    term: '落ちサビ（静かなサビ）',
    reading: 'おちさび',
    readingAliases: ['落ちサビ'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: 'サビのメロディをあえて静かな伴奏で歌う、2番サビ後などに置かれる抑えた聴かせ方。',
    plainExplanation:
      '同じ見せ場をもう一度、今度は小さな声でささやくように演奏し直す場面。音量を落とすことで逆に歌詞やメロディの「言葉」に注意を向けさせる効果がある。',
    dawUsage:
      'サビのコード進行はそのままに、ドラムを抜く・伴奏をwhole-note-padに差し替える・ベロシティを全体的に下げるなどで静けさを作る。',
    relatedIds: ['band-sabi', 'band-ras-sabi'],
  },
  {
    id: 'band-ras-sabi',
    term: '大サビ・ラスサビ（Final Chorus）',
    reading: 'らすさび',
    readingAliases: ['だいさび', 'final chorus'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '曲の最後に置かれる、それまでで最も盛り上がる最終のサビ。転調やオクターブ上げを伴うことも多い。',
    plainExplanation:
      '物語の終盤、最初の見せ場を今度は最大の盛り上がりで、時には視点を変えて再現する「フィナーレ」の部分。これまでの展開すべての集大成として鳴らされる。',
    dawUsage:
      '半音〜全音の転調、オクターブユニゾンの追加、対旋律やベースラインの重ねがけなどで、通常のサビよりも厚みのあるアレンジにする。',
    relatedIds: ['band-sabi', 'band-key-change', 'band-ochi-sabi'],
  },
  {
    id: 'band-interlude',
    term: '間奏（Interlude / Guitar Solo）',
    reading: 'かんそう',
    readingAliases: ['interlude', 'ギターソロ'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: '歌が一旦止み、楽器（ギターソロ等）がメロディを担当する、歌と歌の間に挟まれる器楽パート。',
    plainExplanation:
      '物語でいったん主人公が退場し、代わりに別の登場人物が見せ場を担当する場面と同じ役割。歌の代わりに楽器が主役になって旋律を聴かせる部分。',
    dawUsage:
      'メロディトラックに歌の代わりとなる楽器音（ギター・シンセリード等）を割り当てて旋律を打ち込む。対旋律生成機能を使うと伴奏との絡みも作りやすい。',
    relatedIds: ['band-c-melo'],
  },
  {
    id: 'band-pickup',
    term: 'ピックアップ（アウフタクト／弱起）',
    reading: 'あうふたくと',
    readingAliases: ['pickup', 'anacrusis', '弱起'],
    category: '曲構成・展開',
    genre: ['バンド', 'DTM共通'],
    shortMeaning: '小節の頭ではなく、その手前の拍（弱拍）からフレーズが始まる出だし方。',
    plainExplanation:
      '助走をつけてから走り出すときのように、小節の頭ではなく、その手前の拍から旋律が始まる出だし方。1拍目に向かって自然に勢いが乗っていく感覚。',
    dawUsage:
      'メロディやボーカルのノート開始位置を、小節線の少し手前（8分音符〜1拍分前）にずらして配置する。機械的に小節頭から始めるより人間らしいフレーズになる。',
    relatedIds: [],
  },
  {
    id: 'band-key-change',
    guidePath: 'guide/modulation/',
    term: '転調（Key Change・半音上げ転調など）',
    reading: 'てんちょう',
    readingAliases: ['key change', 'modulation'],
    category: '曲構成・展開',
    genre: ['バンド', 'EDM'],
    shortMeaning: '曲の途中でキー（調）を変え、同じメロディでもより高く・新鮮に聴かせるテクニック。ラスサビ前の半音〜全音上げが定番。',
    plainExplanation:
      '同じ道をもう一度歩くのに、今度は一段高い場所を歩くような感覚。演奏する側には難易度が上がるが、聴き手には明確な「盛り上がった感」を与える。',
    dawUsage:
      '転調後のセクションのコード進行をすべて半音〜全音移調する。このアプリでは新しいセクションを生成し直し、雰囲気タグのキーを変更してから再生成するのが簡単。',
    relatedIds: ['band-ras-sabi', 'band-c-melo'],
  },
  {
    id: 'band-head-chorus',
    term: '頭サビ（いきなりサビから始まる構成）',
    reading: 'あたまさび',
    readingAliases: ['head chorus', '頭サビ'],
    category: '曲構成・展開',
    genre: ['バンド'],
    shortMeaning: 'イントロの代わりに、曲の冒頭でいきなりサビを歌う構成。短時間で曲の魅力を伝えたい時に使われる。',
    plainExplanation:
      '映画の予告編が、本編の一番盛り上がるシーンをいきなり見せるような構成に近い。最初の数秒で聴き手の心をつかみたい時の切り札。',
    dawUsage:
      '通常Chorusに割り当てる刻み系伴奏・彩りコードを、曲の先頭セクションにそのまま適用する。その後に通常のイントロ〜Aメロへ続ける構成にする。',
    relatedIds: ['band-sabi', 'band-intro'],
  },
  {
    id: 'band-fadeout',
    term: 'フェードアウト／カットアウト',
    reading: 'ふぇーどあうと',
    readingAliases: ['fade out', 'cut out'],
    category: '曲構成・展開',
    genre: ['バンド', 'EDM', 'DTM共通'],
    shortMeaning: '曲の終わり方。徐々に音量を下げていく「フェードアウト」と、ある瞬間でスパッと終わる「カットアウト」の2種類がある。',
    plainExplanation:
      'フェードアウトは遠ざかる救急車のサイレンのように音量がだんだん小さくなっていく終わり方、カットアウトは「はい、ここまで！」の掛け声に合わせて全員がピタッと動きを止めるような終わり方に相当する。',
    dawUsage:
      'フェードアウトはマスターフェーダーのボリュームオートメーションを曲末尾で0まで下げて作る。カットアウトは最後の1音の長さをきっちり揃えて全パート同時に切る。',
    relatedIds: ['edm-dj-outro'],
  },
];
