// ============================================================================
// projectStorage.ts
// 「楽曲データ（ProjectDocument）」の localStorage 永続化層（フェーズS）。
// - 現在編集中プロジェクトの自動保存・復元
// - 複数プロジェクトの一覧管理（新規作成・名前変更・切替・削除）
// - JSONエクスポート／インポート（バックアップ・移行用）
// - 壊れたデータ・旧スキーマでもクラッシュせず初期状態へフォールバックするバリデーション
// ============================================================================

import type { ChordEvent, GenerationSettings, ProjectDocument, ProjectSection, TimeSignature } from '@/types';
import { PROJECT_DOCUMENT_SCHEMA_VERSION, createDefaultGenerationSettings, createNewProjectDocument } from '@/types';
import { createChordEvent, ticksPerMeasureOf } from '@/lib/theory/chordEvents';

const KEY_CURRENT_PROJECT_ID = 'dtm-app:currentProjectId';
const KEY_PROJECT_INDEX = 'dtm-app:projectIndex';
const PROJECT_DOC_PREFIX = 'dtm-app:project:';

/** プロジェクト一覧表示用の軽量メタデータ（本体を全件読み込まずに一覧表示するため）。 */
export interface ProjectSummary {
  id: string;
  title: string;
  updatedAt: string;
}

function isBrowserEnv(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function docKey(id: string): string {
  return `${PROJECT_DOC_PREFIX}${id}`;
}

// ---------------------------------------------------------------------------
// バリデーション・マイグレーション
// ---------------------------------------------------------------------------

function isTimeSignature(value: unknown): value is TimeSignature {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.numerator === 'number' && typeof v.denominator === 'number';
}

function isChordEvent(value: unknown): value is ChordEvent {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.startTick === 'number' &&
    Number.isFinite(v.startTick) &&
    typeof v.durationTick === 'number' &&
    Number.isFinite(v.durationTick) &&
    !!v.chord &&
    typeof v.chord === 'object'
  );
}

function isGenerationSettings(value: unknown): value is GenerationSettings {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    (v.keyPreference === 'random' || typeof v.keyPreference === 'number') &&
    typeof v.spiceLevel === 'number' &&
    (v.voicingStyle === null || typeof v.voicingStyle === 'string') &&
    typeof v.harmonicRhythm === 'string'
  );
}

function isProjectSection(value: unknown): value is ProjectSection {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.role === 'string' &&
    typeof v.label === 'string' &&
    typeof v.measureCount === 'number' &&
    Array.isArray(v.chordEvents) &&
    v.chordEvents.every(isChordEvent) &&
    Array.isArray(v.lockedMeasures) &&
    v.lockedMeasures.every((m) => typeof m === 'number') &&
    typeof v.tracks === 'object' &&
    v.tracks !== null
  );
}

/** v1形式のchordProgression配列1要素（measureIndexを持つ和音データ）として有効かどうか。 */
function isLegacyV1Chord(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return typeof v.measureIndex === 'number' && Number.isFinite(v.measureIndex);
}

/** v1（schemaVersion:1）形式のセクションかどうか（chordProgression配列を持つ旧形式）。 */
function isLegacyV1Section(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.role === 'string' &&
    typeof v.label === 'string' &&
    typeof v.measureCount === 'number' &&
    Array.isArray(v.chordProgression) &&
    v.chordProgression.every(isLegacyV1Chord) &&
    typeof v.tracks === 'object' &&
    v.tracks !== null
  );
}

/**
 * 任意の値が有効な ProjectDocument（現行スキーマ、schemaVersion:2）かどうかを検証する。
 * 壊れたJSON・旧スキーマ・他アプリのデータ等、想定外の値を安全に弾くための型ガード。
 */
export function isValidProjectDocument(value: unknown): value is ProjectDocument {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== PROJECT_DOCUMENT_SCHEMA_VERSION) return false;
  if (typeof v.id !== 'string' || v.id.length === 0) return false;
  if (typeof v.title !== 'string') return false;
  if (typeof v.updatedAt !== 'string') return false;
  if (typeof v.moodTagId !== 'string') return false;
  if (typeof v.bpm !== 'number' || !Number.isFinite(v.bpm) || v.bpm <= 0) return false;
  if (!isTimeSignature(v.timeSignature)) return false;
  if (typeof v.accompanimentPatternId !== 'string') return false;
  if (v.measureCount !== 4 && v.measureCount !== 8) return false;
  if (!isGenerationSettings(v.generationSettings)) return false;
  if (!Array.isArray(v.sections) || v.sections.length === 0) return false;
  if (!v.sections.every(isProjectSection)) return false;
  if (typeof v.currentSectionId !== 'string') return false;
  if (!(v.sections as ProjectSection[]).some((s) => s.id === v.currentSectionId)) return false;
  return true;
}

/**
 * schemaVersion:1（または未設定）の旧形式データを検証する型ガード。
 * generationSettings・lockedMeasures・chordEventsを持たず、各セクションが
 * 「1小節1コード」のchordProgression配列を持つ旧スキーマ。
 */
function isLegacyV1Document(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  if (v.schemaVersion !== 1 && v.schemaVersion !== undefined) return false;
  if (typeof v.id !== 'string' || v.id.length === 0) return false;
  if (typeof v.title !== 'string') return false;
  if (typeof v.updatedAt !== 'string') return false;
  if (typeof v.moodTagId !== 'string') return false;
  if (typeof v.bpm !== 'number' || !Number.isFinite(v.bpm) || v.bpm <= 0) return false;
  if (!isTimeSignature(v.timeSignature)) return false;
  if (typeof v.accompanimentPatternId !== 'string') return false;
  if (v.measureCount !== 4 && v.measureCount !== 8) return false;
  if (!Array.isArray(v.sections) || v.sections.length === 0) return false;
  if (!v.sections.every(isLegacyV1Section)) return false;
  if (typeof v.currentSectionId !== 'string') return false;
  return true;
}

/** v1形式の1セクション（chordProgression配列）をv2形式（chordEvents配列）へ変換する。 */
function migrateLegacySection(legacy: Record<string, unknown>, ticksPerMeasure: number): ProjectSection {
  const legacyProgression = legacy.chordProgression as Array<{ measureIndex: number } & Record<string, unknown>>;
  const chordEvents: ChordEvent[] = legacyProgression.map((chord) =>
    createChordEvent(
      chord as unknown as ProjectSection['chordEvents'][number]['chord'],
      chord.measureIndex * ticksPerMeasure,
      ticksPerMeasure,
    ),
  );
  return {
    id: legacy.id as string,
    role: legacy.role as ProjectSection['role'],
    label: legacy.label as string,
    measureCount: legacy.measureCount as number,
    chordEvents,
    lockedMeasures: [],
    tracks: legacy.tracks as ProjectSection['tracks'],
  };
}

/** v1（schemaVersion:1、またはschemaVersion未設定）形式のProjectDocumentをv2形式へ変換する。 */
function migrateV1ToV2(legacy: Record<string, unknown>): ProjectDocument {
  const timeSignature = legacy.timeSignature as TimeSignature;
  const ticksPerMeasure = ticksPerMeasureOf(timeSignature);
  const sections = (legacy.sections as Array<Record<string, unknown>>).map((s) =>
    migrateLegacySection(s, ticksPerMeasure),
  );
  return {
    schemaVersion: PROJECT_DOCUMENT_SCHEMA_VERSION,
    id: legacy.id as string,
    title: legacy.title as string,
    updatedAt: legacy.updatedAt as string,
    moodTagId: legacy.moodTagId as ProjectDocument['moodTagId'],
    bpm: legacy.bpm as number,
    timeSignature,
    accompanimentPatternId: legacy.accompanimentPatternId as ProjectDocument['accompanimentPatternId'],
    measureCount: legacy.measureCount as 4 | 8,
    generationSettings: createDefaultGenerationSettings(),
    sections,
    currentSectionId: sections.some((s) => s.id === legacy.currentSectionId)
      ? (legacy.currentSectionId as string)
      : sections[0].id,
  };
}

/**
 * 読み込んだ値を ProjectDocument（現行スキーマ）として復元する。
 * - 既にv2として有効な値はそのまま返す。
 * - schemaVersion:1（または未設定）の旧形式データは、データ欠損やクラッシュなく
 *   自動でv2構造（ChordEvent[]・generationSettings・lockedMeasures）へ変換する。
 * - いずれにも当たらない（壊れたデータ・他アプリのデータ等）場合は例外を投げずに
 *   新規プロジェクトへフォールバックする（アプリ全体をクラッシュさせないため）。
 */
/**
 * migrateProjectDocument / loadProject の両方から使う共通判定。
 * 有効なv2データ・移行可能なv1データのいずれでもない場合はnullを返す
 * （呼び出し側がフォールバック方針を決める：新規作成するか、他の候補を探すか）。
 */
function tryMigrateProjectDocument(raw: unknown): ProjectDocument | null {
  if (isValidProjectDocument(raw)) return raw;
  if (isLegacyV1Document(raw)) return migrateV1ToV2(raw);
  return null;
}

export function migrateProjectDocument(raw: unknown): ProjectDocument {
  return tryMigrateProjectDocument(raw) ?? createNewProjectDocument();
}

// ---------------------------------------------------------------------------
// 単一プロジェクトの読み書き
// ---------------------------------------------------------------------------

export function loadProject(id: string): ProjectDocument | null {
  if (!isBrowserEnv()) return null;
  try {
    const raw = window.localStorage.getItem(docKey(id));
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return tryMigrateProjectDocument(parsed);
  } catch {
    return null;
  }
}

export function saveProject(doc: ProjectDocument): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(docKey(doc.id), JSON.stringify(doc));
    const index = loadProjectIndex();
    const nextIndex = index.filter((p) => p.id !== doc.id);
    nextIndex.push({ id: doc.id, title: doc.title, updatedAt: doc.updatedAt });
    saveProjectIndex(nextIndex);
  } catch {
    // 保存容量超過・プライベートモード等は静かに無視する（致命的ではないため）。
  }
}

export function deleteProject(id: string): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.removeItem(docKey(id));
  } catch {
    // noop
  }
  saveProjectIndex(loadProjectIndex().filter((p) => p.id !== id));
}

// ---------------------------------------------------------------------------
// プロジェクト一覧（インデックス）
// ---------------------------------------------------------------------------

export function loadProjectIndex(): ProjectSummary[] {
  if (!isBrowserEnv()) return [];
  try {
    const raw = window.localStorage.getItem(KEY_PROJECT_INDEX);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is ProjectSummary =>
        !!p && typeof p === 'object' && typeof p.id === 'string' && typeof p.title === 'string' && typeof p.updatedAt === 'string',
    );
  } catch {
    return [];
  }
}

export function saveProjectIndex(index: ProjectSummary[]): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(KEY_PROJECT_INDEX, JSON.stringify(index));
  } catch {
    // noop
  }
}

// ---------------------------------------------------------------------------
// 「現在開いているプロジェクト」ポインタ
// ---------------------------------------------------------------------------

export function getCurrentProjectId(): string | null {
  if (!isBrowserEnv()) return null;
  try {
    return window.localStorage.getItem(KEY_CURRENT_PROJECT_ID);
  } catch {
    return null;
  }
}

export function setCurrentProjectId(id: string): void {
  if (!isBrowserEnv()) return;
  try {
    window.localStorage.setItem(KEY_CURRENT_PROJECT_ID, id);
  } catch {
    // noop
  }
}

/**
 * アプリ起動時に呼ぶ: 「現在のプロジェクト」を読み込む。
 * - current-project-idが無い/読み込めない場合、保存済み一覧の最新(updatedAt降順)を使う。
 * - それも無ければ新規プロジェクトを作成して返す（この時点ではまだlocalStorageに保存しない。
 *   最初の自動保存タイミングで保存される）。
 */
export function loadInitialProject(): ProjectDocument {
  const currentId = getCurrentProjectId();
  if (currentId) {
    const doc = loadProject(currentId);
    if (doc) return doc;
  }
  const index = [...loadProjectIndex()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  for (const summary of index) {
    const doc = loadProject(summary.id);
    if (doc) return doc;
  }
  return createNewProjectDocument();
}

// ---------------------------------------------------------------------------
// JSONエクスポート／インポート
// ---------------------------------------------------------------------------

export function downloadProjectAsJsonFile(doc: ProjectDocument, filename?: string): void {
  if (!isBrowserEnv()) return;
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename ?? `${doc.title || 'project'}-${doc.id}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

/**
 * JSONファイルからプロジェクトを読み込む。
 * - idの重複を避けるため、インポート時は必ず新しいidを割り当てる
 *   （既存プロジェクトを上書きしてしまう事故を防ぐ）。
 */
export async function parseProjectFromFile(file: File): Promise<ProjectDocument> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('ファイルの形式が正しくありません（JSONとして読み込めませんでした）。');
  }
  const migrated = migrateProjectDocument(parsed);
  return {
    ...migrated,
    id: `project-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    updatedAt: new Date().toISOString(),
  };
}
