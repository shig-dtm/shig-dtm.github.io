// ============================================================================
// DTM作曲支援ラボ - 共通型定義
// すべてのモジュール（音楽理論エンジン・MIDI生成・UI）はこの型に準拠すること。
// ============================================================================

import type { GuidePath } from '@/data/guideLinks';

// ---------------------------------------------------------------------------
// 雰囲気タグ（機能①②④で共通利用。idは src/data/cubaseRecipes.json の
// moodTag id と完全一致させること）
// ---------------------------------------------------------------------------

export type MoodTagId =
  | 'lofi_chill'
  | 'emotional_ballad'
  | 'anime_rock_upbeat'
  | 'midnight_drive_citypop'
  | 'dark_serious'
  | 'kawaii_future_bass';

export interface MoodTagInfo {
  id: MoodTagId;
  label: string;
  description: string;
}

export const MOOD_TAGS: MoodTagInfo[] = [
  { id: 'lofi_chill', label: 'チル・Lo-Fi', description: '深夜に聴きたくなる、力の抜けた温かいローファイサウンド' },
  { id: 'emotional_ballad', label: '切ない・エモい', description: '透明感と余韻のある、感情に訴えるバラード' },
  { id: 'anime_rock_upbeat', label: '疾走感・アニメOP風', description: 'バンドサウンドで駆け抜ける、アップテンポなロック' },
  { id: 'midnight_drive_citypop', label: '夜中のドライブ', description: '80年代シティポップ風の浮遊感あるグルーヴ' },
  { id: 'dark_serious', label: 'ダーク・シリアス', description: '不穏で張り詰めた、シネマティックな緊張感' },
  {
    id: 'kawaii_future_bass',
    label: 'Kawaii Future Bass',
    description: 'maj7・セカンダリードミナントを多用した、キラキラ可愛いボーカルチョップ系サウンド',
  },
];

// ---------------------------------------------------------------------------
// 拍子・伴奏パターン
// ---------------------------------------------------------------------------

export interface TimeSignature {
  numerator: number;
  denominator: number;
}

export const DEFAULT_TIME_SIGNATURE: TimeSignature = { numerator: 4, denominator: 4 };

export type AccompanimentPatternId =
  | 'whole-note-pad'
  | 'arpeggio'
  | 'bridge-mute-comping'
  | 'break-rhythm'
  | 'bassline';

export interface AccompanimentPatternInfo {
  id: AccompanimentPatternId;
  label: string; // バンド用語の正式名
  supplement: string; // 役割の補足（初心者にもわかりやすい言葉で）
}

export const ACCOMPANIMENT_PATTERNS: AccompanimentPatternInfo[] = [
  {
    id: 'whole-note-pad',
    label: 'ピアノ白玉',
    supplement: '1小節まるごと音を伸ばし続ける持続和音。コードの響きだけを薄く広げて土台を支える奏法。',
  },
  {
    id: 'arpeggio',
    label: 'ピアノアルペジオ',
    supplement: '分散和音。和音の構成音を順番に鳴らす奏法。',
  },
  {
    id: 'bridge-mute-comping',
    label: 'ギターブリッジミュート風刻み',
    supplement: '音を短く切った8分音符の刻み。歯切れよく「チャッチャッ」とリズムを刻む役割。',
  },
  {
    id: 'break-rhythm',
    label: 'ブレイク入りリズム',
    supplement: '一瞬すべての音が止まってキメを作る展開。急に静かになる演出。',
  },
  {
    id: 'bassline',
    label: 'ベースライン',
    supplement: 'コードのルート音（根音）を中心に鳴らす低音パターン。曲全体の土台を支える役割。',
  },
];

// ---------------------------------------------------------------------------
// コード進行・「当たり音」理論
// ---------------------------------------------------------------------------

export type ChordQuality =
  | 'maj7'
  | 'min7'
  | 'dom7'
  | 'min7b5'
  | 'maj6'
  | 'min6'
  | 'dim7'
  | 'sus4'
  | 'maj'
  | 'min'
  // 「もっとおしゃれにする」でmaj7/min7/dom7をさらに1段階リッチにするための9thコード。
  | 'maj9'
  | 'min9'
  | 'dom9';

/** ピアノロール表示・配色判定で使う音の役割分類。 */
export type NoteRole = 'chord-tone' | 'tension' | 'avoid' | 'out-of-scale';

export interface ChordDefinition {
  measureIndex: number; // 0始まり
  rootPitchClass: number; // 0-11 (C=0, C#=1, ...)
  quality: ChordQuality;
  /** 分数コード（オンコード）の最低音（0-11）。省略時はrootPitchClassと同じ（通常のコード）。 */
  bassPitchClass?: number;
  chordName: string; // 表示用コード名 例: "Cmaj7"（分数コードの場合は "G/B" のように表示）
  /** 和音構成音（ルート・3度・5度・7度）。絶対MIDIノート番号、G3〜G5付近の実用音域に配置。 */
  chordToneMidis: number[];
  /** テンションノート（9th/11th/13th等）。同じく絶対MIDIノート番号。 */
  tensionMidis: number[];
  /** アボイドノート（和音と濁る音）。同じく絶対MIDIノート番号。 */
  avoidMidis: number[];
  /** このコードに紐づくダイアトニックスケールの構成音（0-11のピッチクラス集合）。 */
  scalePitchClasses: number[];
}

export type ChordProgression = ChordDefinition[];

// ---------------------------------------------------------------------------
// コードイベント（フェーズC: ハーモニックリズムのデータモデル刷新）
// 「1小節＝1コード」の配列インデックス前提を廃止し、セクション先頭からの
// 相対Tickで開始位置・長さを持つイベント配列として表現する。
// 標準（1小節1コード）・動きあり（2拍チェンジ）・シンコペーション（前食い）の
// いずれも、ここでのstartTick/durationTickとして正確にデータ化される。
// ---------------------------------------------------------------------------

export interface ChordEvent {
  id: string;
  chord: ChordDefinition;
  /** セクション先頭からの相対Tick。 */
  startTick: number;
  durationTick: number;
}

/** 響きスタイル（ストレート／都会的／ワイド・EDM向け）。 */
export type VoicingStyle = 'straight' | 'urban' | 'wide';

/** 切り替えリズム（標準／動きあり／シンコペーション）。 */
export type HarmonicRhythmStyle = 'standard' | 'half-measure-change' | 'syncopated';

/** キー設定の指定方法。'random'=毎回ランダム（おまかせ）、数値=固定キー（0-11）。 */
export type KeyPreference = 'random' | number;

/**
 * コード進行生成の設定（フェーズC: プロジェクト単位で永続化）。
 * スライダー操作そのものはUndo対象にしない（楽曲データ本体の変更操作のみを
 * 履歴へ積む設計のため）。
 */
export interface GenerationSettings {
  keyPreference: KeyPreference;
  /** 冒険度（0=王道・変異なし 〜 100=実験的・変異多め）。 */
  spiceLevel: number;
  /** nullは「クオリティを変更しない」（指定なし）を表す。 */
  voicingStyle: VoicingStyle | null;
  harmonicRhythm: HarmonicRhythmStyle;
}

export function createDefaultGenerationSettings(): GenerationSettings {
  return {
    keyPreference: 'random',
    spiceLevel: 0,
    voicingStyle: null,
    harmonicRhythm: 'standard',
  };
}

// ---------------------------------------------------------------------------
// 有名コード進行（キー指定で生成）
// ---------------------------------------------------------------------------

export type FamousProgressionId = 'oudou' | 'komuro' | 'marusa' | 'canon';

export interface FamousProgressionInfo {
  id: FamousProgressionId;
  label: string;
  romanNumerals: string; // 度数表記（例: "IV - V - iii - vi"）
  description: string;
}

export const FAMOUS_PROGRESSIONS: FamousProgressionInfo[] = [
  {
    id: 'oudou',
    label: '王道進行',
    romanNumerals: 'IV → V → iii → vi',
    description: 'アニメ・J-POPのサビで非常によく使われる定番進行。切なさと高揚感をあわせ持つ。例: 「君の知らない物語」',
  },
  {
    id: 'komuro',
    label: '小室進行',
    romanNumerals: 'vi → IV → V → I',
    description: '小室哲哉氏のプロデュース曲で多用された、90年代J-POPを象徴する進行。',
  },
  {
    id: 'marusa',
    label: '丸サ進行',
    romanNumerals: 'IV → III7 → vi → I7',
    description:
      '椎名林檎「丸の内サディスティック」由来。III7とI7はキーの外の音を含むセカンダリードミナントで、おしゃれな浮遊感を生む。',
  },
  {
    id: 'canon',
    label: 'カノン進行',
    romanNumerals: 'I → V → vi → iii → IV → I → IV → V',
    description: 'パッヘルベルのカノン由来の8コードループ。J-POPバラードで定番の王道進行。',
  },
];

// ---------------------------------------------------------------------------
// MIDIノートイベント（プレビュー再生・SMF書き出し共通）
// ---------------------------------------------------------------------------

/** 4分音符あたりのティック数（SMF Format1のDivisionと完全に一致させること）。 */
export const TICKS_PER_QUARTER_NOTE = 480;

/**
 * 'accompaniment'|'melody' は初期実装からの既存値（後方互換のため維持）。
 * 'bass'|'counter-melody'|'drums' はPhase B（パート・フレーズ生成）以降で使用する拡張値。
 */
export type MidiTrackKind = 'accompaniment' | 'melody' | 'bass' | 'counter-melody' | 'drums';

/**
 * GM(General MIDI)ドラムマップの主要ノート番号（Phase B: ドラム＆フィルイン生成で使用）。
 * 'drums'トラックのMidiNoteEvent.pitchにはこれらの値のみを使うこと。
 */
export const GM_KICK = 36;
export const GM_SNARE = 38;
export const GM_CLOSED_HIHAT = 42;
export const GM_CRASH = 49;

export interface MidiNoteEvent {
  track: MidiTrackKind;
  pitch: number; // 0-127
  startTick: number;
  durationTicks: number;
  velocity: number; // 1-127
}

export interface GeneratedArrangement {
  moodTagId: MoodTagId;
  bpm: number;
  timeSignature: TimeSignature;
  accompanimentPatternId: AccompanimentPatternId;
  measureCount: 4 | 8;
  chordProgression: ChordProgression;
  accompanimentNotes: MidiNoteEvent[];
}

// ---------------------------------------------------------------------------
// セクション・1曲構成（pronpt02.md Phase A拡張）
// ---------------------------------------------------------------------------

export type SectionRole =
  | 'Intro'
  | 'A'
  | 'B'
  | 'Chorus'
  | 'Outro'
  // --- pronpt03.md: EDM曲構成対応で追加 ---
  | 'Verse'
  | 'Breakdown'
  | 'BuildUp'
  | 'Drop';

export interface ProjectSection {
  id: string;
  role: SectionRole;
  label: string; // 表示名（例: "Intro", "サビ"）
  measureCount: number;
  chordEvents: ChordEvent[];
  /** ロック中の小節インデックス（0始まり）。再生成時、これらの小節のChordEventは変更しない。 */
  lockedMeasures: number[];
  /** トラック種別ごとのノート配列。startTick/durationTicksはこのセクション先頭からの相対tick。 */
  tracks: Partial<Record<MidiTrackKind, MidiNoteEvent[]>>;
}

export type SongStructurePresetId =
  | 'anison_standard'
  | 'vocaloid_net'
  | 'chill_bgm'
  // --- pronpt03.md: EDM曲構成対応で追加 ---
  | 'edm_progressive'
  | 'edm_future_bass_hybrid';

export interface SongStructurePresetInfo {
  id: SongStructurePresetId;
  label: string;
  description: string;
}

export const SONG_STRUCTURE_PRESETS: SongStructurePresetInfo[] = [
  { id: 'anison_standard', label: '王道アニソン', description: 'Intro→A→B→サビ→A→B→サビ→Outroの王道構成' },
  { id: 'vocaloid_net', label: 'ボカロ・ネット音楽風', description: '展開が早く転調やキメを多用するボカロ曲風構成' },
  { id: 'chill_bgm', label: 'チルBGM', description: '起伏を抑え、ループしやすい落ち着いた構成' },
  {
    id: 'edm_progressive',
    label: '王道EDM（Progressive House / Big Room風）',
    description: 'Intro→Breakdown→Build-up→Drop1→Breakdown→Build-up→Drop2→Outroの王道EDM構成',
  },
  {
    id: 'edm_future_bass_hybrid',
    label: 'Kawaii Future Bass',
    description: 'メロディックなVerse・Build-up・Dropを組み合わせた、歌モノ・ボーカルチョップ主体のKawaii Future Bass構成',
  },
];

// ---------------------------------------------------------------------------
// 音作りレシピ（機能④。src/data/cubaseRecipes.json と同じ構造。
// 内容はCubase/Mac向けTipsだが、型名自体はDAW汎用の名称にしている）
// ---------------------------------------------------------------------------

export interface SoundRecipeInstrument {
  plugin: string;
  searchKeyword: string;
  presetExample: string;
  tip: string;
}

export interface SoundRecipeInsert {
  slot: number;
  effect: string;
  settings: string;
  reason: string;
}

export interface SoundRecipeSend {
  effect: string;
  settings: string;
  reason: string;
}

export interface SoundRecipe {
  id: string;
  moodTag: string;
  title: string;
  targetPart: string;
  instrument: SoundRecipeInstrument;
  inserts: SoundRecipeInsert[];
  send: SoundRecipeSend;
  cubaseWorkTip: string;
}

// ---------------------------------------------------------------------------
// DTM・バンド用語辞典（機能⑤）
// ---------------------------------------------------------------------------

export type GlossaryCategory =
  | 'リズム・演奏'
  | 'ミックス・エフェクト'
  | '打ち込み'
  | '構成・アレンジ'
  // --- pronpt03.md: EDM・バンド用語辞典拡充で追加 ---
  | '曲構成・展開'
  | 'EDMサウンド・演出'
  | 'バンド奏法・リズム'
  | 'ミックス・DAW操作'
  // --- ユーザーの主要制作ジャンル（Kawaii Future Bass）特化で追加 ---
  | 'Kawaii Future Bass';

/** 用語が主にどのジャンル文脈で使われるか（複数可）。未指定は従来どおり「DTM共通」相当として扱う。 */
export type GlossaryGenre = 'EDM' | 'バンド' | 'DTM共通';

export interface GlossaryTerm {
  id: string;
  term: string;
  reading: string;
  category: GlossaryCategory;
  shortMeaning: string;
  /** 特定の楽器・ジャンルの経験に限定せず、初心者にもわかりやすい言葉で噛み砕いた説明。 */
  plainExplanation: string;
  dawUsage: string;
  /** この用語が使われるジャンル文脈（pronpt03.md拡張、省略可＝既存データとの後方互換用）。 */
  genre?: GlossaryGenre[];
  /** reading以外の検索用別名・英字表記（例: ["どろっぷ", "drop"]）。省略可。 */
  readingAliases?: string[];
  /** 関連用語のID配列。クリックでジャンプするクロスリンクに使う。省略可。 */
  relatedIds?: string[];
  /** 内容が対応する作曲ガイド記事のパス（例: 'guide/modulation/'）。src/data/guideLinks.ts の GUIDE_PATHS から選ぶ。省略可。 */
  guidePath?: GuidePath;
}

// ---------------------------------------------------------------------------
// アプリ全体のプロジェクト状態
// ---------------------------------------------------------------------------

export type TabKey = 'construction' | 'parts' | 'balance' | 'daw';

export interface ProjectState {
  moodTagId: MoodTagId;
  bpm: number;
  timeSignature: TimeSignature;
  accompanimentPatternId: AccompanimentPatternId;
  /** 1曲分のセクション配列。単一進行運用中は常に要素数1（後方互換）。 */
  sections: ProjectSection[];
  currentSectionId: string;
  activeTab: TabKey;
}

function createInitialSectionId(): string {
  return 'section-initial';
}

export function createEmptySection(): ProjectSection {
  return {
    id: createInitialSectionId(),
    role: 'A',
    label: 'メイン',
    measureCount: 4,
    chordEvents: [],
    lockedMeasures: [],
    tracks: {},
  };
}

export function createEmptyProjectState(): ProjectState {
  const initialSection = createEmptySection();
  return {
    moodTagId: 'lofi_chill',
    bpm: 80,
    timeSignature: DEFAULT_TIME_SIGNATURE,
    accompanimentPatternId: 'whole-note-pad',
    sections: [initialSection],
    currentSectionId: initialSection.id,
    activeTab: 'construction',
  };
}

// ---------------------------------------------------------------------------
// 永続化されるプロジェクトデータ（フェーズS: 自動保存・複数プロジェクト管理・Undo/Redo）
// ProjectState のうち「保存すべき楽曲データ」だけを抜き出した型。
// activeTab・lastGeneratedSource等のUI一時状態はここには含めない。
// ---------------------------------------------------------------------------

export const PROJECT_DOCUMENT_SCHEMA_VERSION = 2 as const;

export interface ProjectDocument {
  schemaVersion: 2;
  id: string;
  title: string;
  /** ISO8601文字列。 */
  updatedAt: string;
  moodTagId: MoodTagId;
  bpm: number;
  timeSignature: TimeSignature;
  accompanimentPatternId: AccompanimentPatternId;
  /** 現在選択中セクションのmeasureCountを表す冗長フィールド（実体はsections[].measureCountが正）。 */
  measureCount: 4 | 8;
  /** コード進行生成の設定（フェーズC: プロジェクト単位で永続化）。 */
  generationSettings: GenerationSettings;
  sections: ProjectSection[];
  currentSectionId: string;
}

function generateProjectId(): string {
  return `project-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createNewProjectDocument(title = '新しいプロジェクト'): ProjectDocument {
  const initialSection = createEmptySection();
  return {
    schemaVersion: PROJECT_DOCUMENT_SCHEMA_VERSION,
    id: generateProjectId(),
    title,
    updatedAt: new Date().toISOString(),
    moodTagId: 'lofi_chill',
    bpm: 80,
    timeSignature: DEFAULT_TIME_SIGNATURE,
    accompanimentPatternId: 'whole-note-pad',
    measureCount: 4,
    generationSettings: createDefaultGenerationSettings(),
    sections: [initialSection],
    currentSectionId: initialSection.id,
  };
}
