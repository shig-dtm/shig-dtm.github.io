import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AccompanimentPatternId,
  ChordEvent,
  FamousProgressionId,
  GenerationSettings,
  MidiNoteEvent,
  MoodTagId,
  ProjectDocument,
  ProjectSection,
  SongStructurePresetId,
  TabKey,
  TimeSignature,
} from '@/types';
import { createNewProjectDocument } from '@/types';
import {
  adjustMakeBrighterEvents,
  adjustMakeFancierEvents,
  applyVoicingStyle,
  buildChordProgressionForAnyMeasureCount,
  chordEventsToProgression,
  createChordEvent,
  detectKeyFromProgression,
  generateAccompanimentNotes,
  generateBassLine,
  generateCounterMelody,
  generateDrumPattern,
  generateFamousProgression,
  getMeasureIndexForTick,
  getTotalDurationTicks,
  mergeLockedMeasureEvents,
  mutateProgression,
  pickRandomMoodVariant,
  progressionToChordEvents,
  suggestNextChords,
  ticksPerMeasureOf,
  type DrumPatternId,
  type NextChordCandidate,
} from '@/lib/theory';
import { raiseTrackByOctave } from '@/lib/analysis';
import {
  buildMidiFileName,
  buildStandardMidiFile,
  buildStandardMidiFileFromSections,
  downloadMidiFile,
} from '@/lib/midi';
import { generateSongStructure as buildSongStructure, ROLE_BASE_LABEL } from '@/lib/song';
import { isTypingTarget } from '@/lib/dom/isTypingTarget';
import {
  downloadProjectAsJsonFile,
  deleteProject as deleteProjectFromStorage,
  loadInitialProject,
  loadProject,
  loadProjectIndex,
  parseProjectFromFile,
  saveProject,
  setCurrentProjectId,
  type ProjectSummary,
} from '@/lib/storage/projectStorage';

const MAX_HISTORY = 40;
const AUTOSAVE_DEBOUNCE_MS = 400;

type AutosaveStatus = 'idle' | 'pending' | 'saved';

interface ProjectContextValue {
  // --- プロジェクト（永続化対象のProjectDocument由来） ---
  projectId: string;
  title: string;
  setTitle: (title: string) => void;
  moodTagId: MoodTagId;
  setMoodTagId: (id: MoodTagId) => void;
  bpm: number;
  setBpm: (bpm: number) => void;
  timeSignature: TimeSignature;
  setTimeSignature: (ts: TimeSignature) => void;
  accompanimentPatternId: AccompanimentPatternId;
  setAccompanimentPatternId: (id: AccompanimentPatternId) => void;
  measureCount: 4 | 8;
  setMeasureCount: (count: 4 | 8) => void;

  /** コード進行生成の設定（フェーズC: プロジェクト単位で永続化。スライダー操作はUndo対象外）。 */
  generationSettings: GenerationSettings;
  setGenerationSettings: (partial: Partial<GenerationSettings>) => void;

  // --- 現在選択中セクションから導出される、既存コンポーネント向けの後方互換フィールド ---
  chordEvents: ChordEvent[];
  /** 現在セクションでロック中の小節インデックス（0始まり）。セクション単位で永続化される。 */
  lockedMeasures: number[];
  toggleMeasureLock: (measureIndex: number) => void;
  accompanimentNotes: MidiNoteEvent[];
  melodyNotes: MidiNoteEvent[];
  bassNotes: MidiNoteEvent[];
  counterMelodyNotes: MidiNoteEvent[];
  drumNotes: MidiNoteEvent[];
  hasGenerated: boolean;

  // --- セクション ---
  sections: ProjectSection[];
  currentSectionId: string;
  currentSection: ProjectSection;
  selectSection: (id: string) => void;
  /**
   * セクションをプリセットから追加する（種別と小節数を指定、末尾に追加して選択状態にする）。
   * generateEmptyがtrueの場合はコード進行を自動生成せず空のまま追加する（デフォルトはfalse＝自動生成）。
   */
  addSection: (role: ProjectSection['role'], measureCount: number, generateEmpty?: boolean) => void;
  /** 指定セクションを複製し、直後に挿入して選択状態にする。 */
  duplicateSection: (sectionId: string) => void;
  /** 指定セクションを左右に1つ並び替える。 */
  moveSection: (sectionId: string, direction: 'left' | 'right') => void;
  /** 指定セクションを削除する（最後の1セクションは削除できない）。 */
  deleteSection: (sectionId: string) => void;

  // --- 4タブナビゲーション（UI一時状態、永続化対象外） ---
  activeTab: TabKey;
  setActiveTab: (tab: TabKey) => void;

  /** 構成・土台タブのどのサブタブで直近の結果を作ったか（UI一時状態、永続化対象外）。 */
  lastGeneratedSource: 'mood' | 'song' | 'famous' | null;
  setLastGeneratedSource: (source: 'mood' | 'song' | 'famous' | null) => void;

  generateSongStructure: (presetId: SongStructurePresetId) => void;

  nextChordCandidates: NextChordCandidate[];
  appendNextChord: (candidate: NextChordCandidate) => void;

  generateDrums: (patternId: DrumPatternId, withFillIn: boolean) => void;
  clearDrums: () => void;
  generateCounterMelody: () => void;
  clearCounterMelody: () => void;
  generateBassLine: () => void;
  clearBassLine: () => void;

  raiseAccompanimentOctave: () => void;

  generateFromMood: () => void;
  generateFromFamousProgression: (progressionId: FamousProgressionId, keyPitchClass: number) => void;
  applyFancier: () => void;
  applyBrighter: () => void;
  setMelodyNotes: (notes: MidiNoteEvent[]) => void;
  toggleMelodyNote: (pitch: number, startTick: number, durationTicks: number) => void;

  exportMidi: () => void;

  // --- Undo / Redo ---
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;

  // --- 自動保存・複数プロジェクト管理 ---
  autosaveStatus: AutosaveStatus;
  lastSavedAt: string | null;
  newProject: () => void;
  listProjects: () => ProjectSummary[];
  switchProject: (id: string) => void;
  deleteProjectById: (id: string) => void;
  exportProject: () => void;
  importProjectFile: (file: File) => Promise<void>;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

/**
 * 雰囲気タグ・小節数・生成設定（キー・冒険度・響きスタイル・切り替えリズム）から、
 * コード進行を生成してChordEvent[]へ変換し、伴奏ノートまで組み立てる純粋関数。
 * 「雰囲気生成」での再生成・「セクション追加」での自動生成の両方から共通で使う。
 * existingEvents/lockedMeasuresを指定すると、ロックされた小節の既存コードが維持される。
 */
function buildGeneratedChordEventsAndAccompaniment(
  moodTagId: MoodTagId,
  measureCount: number,
  generationSettings: GenerationSettings,
  timeSignature: TimeSignature,
  accompanimentPatternId: AccompanimentPatternId,
  bpm: number,
  existingEvents: ChordEvent[],
  lockedMeasures: number[],
): { chordEvents: ChordEvent[]; accompanimentNotes: MidiNoteEvent[] } {
  const baseChoice = pickRandomMoodVariant(moodTagId);
  const keyPitchClass =
    generationSettings.keyPreference === 'random' ? baseChoice.keyPitchClass : generationSettings.keyPreference;

  let progression = buildChordProgressionForAnyMeasureCount(moodTagId, measureCount, keyPitchClass, baseChoice.variantIndex);

  const lockedMeasureIndices = lockedMeasures.length > 0 ? new Set(lockedMeasures) : undefined;

  if (generationSettings.spiceLevel > 0) {
    progression = mutateProgression(progression, {
      keyPitchClass,
      adventureLevel: generationSettings.spiceLevel,
      lockedMeasureIndices,
    });
  }

  if (generationSettings.voicingStyle) {
    progression = applyVoicingStyle(progression, generationSettings.voicingStyle);
  }

  const ticksPerMeasure = ticksPerMeasureOf(timeSignature);
  let chordEvents = progressionToChordEvents(progression, ticksPerMeasure, generationSettings.harmonicRhythm);
  chordEvents = mergeLockedMeasureEvents(existingEvents, chordEvents, lockedMeasures, ticksPerMeasure);

  const accompanimentNotes = generateAccompanimentNotes(chordEvents, accompanimentPatternId, timeSignature, bpm);
  return { chordEvents, accompanimentNotes };
}

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [doc, setDocState] = useState<ProjectDocument>(() => loadInitialProject());
  const docRef = useRef(doc);
  useEffect(() => {
    docRef.current = doc;
  }, [doc]);

  // --- Undo/Redo履歴（ProjectDocumentのスナップショットを最大40件保持） ---
  const pastRef = useRef<ProjectDocument[]>([]);
  const futureRef = useRef<ProjectDocument[]>([]);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  /**
   * ProjectDocumentを更新する唯一の入口。既定では更新前のスナップショットを
   * Undo履歴へpushし、Redo履歴をクリアする（枝分かれした未来は破棄する）。
   * セクション選択・生成設定（スライダー等）の変更のようにUndo対象にしたくない
   * 操作はskipHistory:trueを渡す。
   */
  const commitDoc = useCallback(
    (updater: (prev: ProjectDocument) => ProjectDocument, options?: { skipHistory?: boolean }) => {
      const prevDoc = docRef.current;
      const nextDoc: ProjectDocument = { ...updater(prevDoc), updatedAt: new Date().toISOString() };

      if (!options?.skipHistory) {
        const nextPast = [...pastRef.current, prevDoc].slice(-MAX_HISTORY);
        pastRef.current = nextPast;
        futureRef.current = [];
        setCanUndo(true);
        setCanRedo(false);
      }

      docRef.current = nextDoc;
      setDocState(nextDoc);
    },
    [],
  );

  const undo = useCallback(() => {
    const past = pastRef.current;
    if (past.length === 0) return;
    const prevDoc = past[past.length - 1];
    const nextPast = past.slice(0, -1);
    const nextFuture = [docRef.current, ...futureRef.current].slice(0, MAX_HISTORY);
    pastRef.current = nextPast;
    futureRef.current = nextFuture;
    setCanUndo(nextPast.length > 0);
    setCanRedo(true);
    docRef.current = prevDoc;
    setDocState(prevDoc);
  }, []);

  const redo = useCallback(() => {
    const future = futureRef.current;
    if (future.length === 0) return;
    const nextDoc = future[0];
    const nextFuture = future.slice(1);
    const nextPast = [...pastRef.current, docRef.current].slice(-MAX_HISTORY);
    pastRef.current = nextPast;
    futureRef.current = nextFuture;
    setCanUndo(true);
    setCanRedo(nextFuture.length > 0);
    docRef.current = nextDoc;
    setDocState(nextDoc);
  }, []);

  // Cmd/Ctrl+Z = Undo、Cmd/Ctrl+Shift+Z または Ctrl+Y = Redo。フォーム入力中は無視する。
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const meta = event.metaKey || event.ctrlKey;
      if (!meta) return;
      if (key === 'z' && event.shiftKey) {
        event.preventDefault();
        redo();
      } else if (key === 'z') {
        event.preventDefault();
        undo();
      } else if (key === 'y') {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // --- 自動保存（400msデバウンス） ---
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setAutosaveStatus('pending');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveProject(doc);
      setCurrentProjectId(doc.id);
      setAutosaveStatus('saved');
      setLastSavedAt(doc.updatedAt);
    }, AUTOSAVE_DEBOUNCE_MS);
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [doc]);

  // --- UI一時状態（永続化・Undo対象外） ---
  const [activeTab, setActiveTab] = useState<TabKey>('construction');
  const [lastGeneratedSource, setLastGeneratedSource] = useState<'mood' | 'song' | 'famous' | null>(null);

  const currentSection = useMemo(
    () => doc.sections.find((s) => s.id === doc.currentSectionId) ?? doc.sections[0],
    [doc.sections, doc.currentSectionId],
  );

  const chordEvents = currentSection.chordEvents;
  const lockedMeasures = currentSection.lockedMeasures;
  const accompanimentNotes = currentSection.tracks.accompaniment ?? [];
  const melodyNotes = currentSection.tracks.melody ?? [];
  const bassNotes = currentSection.tracks.bass ?? [];
  const counterMelodyNotes = currentSection.tracks['counter-melody'] ?? [];
  const drumNotes = currentSection.tracks.drums ?? [];
  const measureCount = (currentSection.measureCount === 8 ? 8 : 4) as 4 | 8;
  const hasGenerated = chordEvents.length > 0;

  /** 現在セクションだけを更新するヘルパー（他セクションには触れない）。 */
  const updateCurrentSection = useCallback(
    (updater: (section: ProjectSection) => ProjectSection, options?: { skipHistory?: boolean }) => {
      commitDoc(
        (d) => ({
          ...d,
          sections: d.sections.map((s) => (s.id === d.currentSectionId ? updater(s) : s)),
        }),
        options,
      );
    },
    [commitDoc],
  );

  const setMoodTagId = useCallback(
    (id: MoodTagId) => commitDoc((d) => ({ ...d, moodTagId: id })),
    [commitDoc],
  );
  const setBpm = useCallback((bpm: number) => commitDoc((d) => ({ ...d, bpm })), [commitDoc]);
  const setTimeSignature = useCallback(
    (ts: TimeSignature) => commitDoc((d) => ({ ...d, timeSignature: ts })),
    [commitDoc],
  );
  const setAccompanimentPatternId = useCallback(
    (id: AccompanimentPatternId) => commitDoc((d) => ({ ...d, accompanimentPatternId: id })),
    [commitDoc],
  );
  const setTitle = useCallback(
    (title: string) => commitDoc((d) => ({ ...d, title }), { skipHistory: true }),
    [commitDoc],
  );
  const setMeasureCount = useCallback(
    (count: 4 | 8) => {
      // 小節数を縮める場合、新しい範囲外に残ったlockedMeasures/chordEventsを
      // そのままにしてしまうと、次回生成時にmergeLockedMeasureEventsが
      // 範囲外のロック小節を「維持すべき」と判定し、measureCountを超える位置に
      // 古いChordEventが残ったまま（かつその間が空小節になる）表示・生成されてしまう。
      // そのため、新しいmeasureCountに収まらない小節のロック・コードは一緒に落とす。
      const ticksPerMeasure = ticksPerMeasureOf(doc.timeSignature);
      updateCurrentSection((s) => ({
        ...s,
        measureCount: count,
        lockedMeasures: s.lockedMeasures.filter((m) => m < count),
        chordEvents: s.chordEvents.filter((e) => getMeasureIndexForTick(e.startTick, ticksPerMeasure) < count),
      }));
    },
    [updateCurrentSection, doc.timeSignature],
  );

  /**
   * コード進行生成の設定（キー・冒険度・響きスタイル・切り替えリズム）を更新する。
   * スライダー操作等でUndoスタックが埋まらないよう、常にskipHistory:trueで
   * コミットする（楽曲データ本体が変わる「生成する」操作のみ履歴に積む）。
   */
  const setGenerationSettings = useCallback(
    (partial: Partial<GenerationSettings>) => {
      commitDoc((d) => ({ ...d, generationSettings: { ...d.generationSettings, ...partial } }), {
        skipHistory: true,
      });
    },
    [commitDoc],
  );

  const toggleMeasureLock = useCallback(
    (measureIndex: number) => {
      updateCurrentSection(
        (s) => {
          const has = s.lockedMeasures.includes(measureIndex);
          return {
            ...s,
            lockedMeasures: has ? s.lockedMeasures.filter((m) => m !== measureIndex) : [...s.lockedMeasures, measureIndex],
          };
        },
        { skipHistory: true },
      );
    },
    [updateCurrentSection],
  );

  const selectSection = useCallback(
    (id: string) => {
      commitDoc((d) => ({ ...d, currentSectionId: id }), { skipHistory: true });
    },
    [commitDoc],
  );

  /** セクション編集（追加・複製・並び替え・削除）はUndo/Redo・自動保存の対象とする。 */
  const addSection = useCallback(
    (role: ProjectSection['role'], newSectionMeasureCount: number, generateEmpty = false) => {
      const generated = generateEmpty
        ? { chordEvents: [] as ChordEvent[], accompanimentNotes: [] as MidiNoteEvent[] }
        : buildGeneratedChordEventsAndAccompaniment(
            doc.moodTagId,
            newSectionMeasureCount,
            doc.generationSettings,
            doc.timeSignature,
            doc.accompanimentPatternId,
            doc.bpm,
            [],
            [],
          );

      const newSection: ProjectSection = {
        id: `section-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        role,
        label: ROLE_BASE_LABEL[role],
        measureCount: newSectionMeasureCount,
        chordEvents: generated.chordEvents,
        lockedMeasures: [],
        tracks: generateEmpty ? {} : { accompaniment: generated.accompanimentNotes },
      };
      commitDoc((d) => ({
        ...d,
        sections: [...d.sections, newSection],
        currentSectionId: newSection.id,
      }));
    },
    [doc.moodTagId, doc.generationSettings, doc.timeSignature, doc.accompanimentPatternId, doc.bpm, commitDoc],
  );

  const duplicateSection = useCallback(
    (sectionId: string) => {
      commitDoc((d) => {
        const index = d.sections.findIndex((s) => s.id === sectionId);
        if (index === -1) return d;
        const original = d.sections[index];
        const copy: ProjectSection = {
          ...original,
          id: `section-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          label: `${original.label}のコピー`,
        };
        const nextSections = [...d.sections];
        nextSections.splice(index + 1, 0, copy);
        return { ...d, sections: nextSections, currentSectionId: copy.id };
      });
    },
    [commitDoc],
  );

  const moveSection = useCallback(
    (sectionId: string, direction: 'left' | 'right') => {
      commitDoc((d) => {
        const index = d.sections.findIndex((s) => s.id === sectionId);
        if (index === -1) return d;
        const targetIndex = direction === 'left' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= d.sections.length) return d;
        const nextSections = [...d.sections];
        [nextSections[index], nextSections[targetIndex]] = [nextSections[targetIndex], nextSections[index]];
        return { ...d, sections: nextSections };
      });
    },
    [commitDoc],
  );

  const deleteSection = useCallback(
    (sectionId: string) => {
      commitDoc((d) => {
        if (d.sections.length <= 1) return d; // 最後の1セクションは削除できない
        const index = d.sections.findIndex((s) => s.id === sectionId);
        if (index === -1) return d;
        const nextSections = d.sections.filter((s) => s.id !== sectionId);
        const nextCurrentId =
          d.currentSectionId === sectionId
            ? (nextSections[Math.max(0, index - 1)]?.id ?? nextSections[0].id)
            : d.currentSectionId;
        return { ...d, sections: nextSections, currentSectionId: nextCurrentId };
      });
    },
    [commitDoc],
  );

  const generateFromMood = useCallback(() => {
    const { chordEvents: newEvents, accompanimentNotes: notes } = buildGeneratedChordEventsAndAccompaniment(
      doc.moodTagId,
      measureCount,
      doc.generationSettings,
      doc.timeSignature,
      doc.accompanimentPatternId,
      doc.bpm,
      currentSection.chordEvents,
      currentSection.lockedMeasures,
    );

    updateCurrentSection((s) => ({
      ...s,
      chordEvents: newEvents,
      tracks: { ...s.tracks, accompaniment: notes, melody: [] },
    }));
  }, [
    doc.moodTagId,
    measureCount,
    doc.generationSettings,
    doc.timeSignature,
    doc.accompanimentPatternId,
    doc.bpm,
    currentSection.chordEvents,
    currentSection.lockedMeasures,
    updateCurrentSection,
  ]);

  const generateFromFamousProgression = useCallback(
    (progressionId: FamousProgressionId, keyPitchClass: number) => {
      const progression = generateFamousProgression(progressionId, keyPitchClass, measureCount);
      const ticksPerMeasure = ticksPerMeasureOf(doc.timeSignature);
      const newEvents = progressionToChordEvents(progression, ticksPerMeasure, doc.generationSettings.harmonicRhythm);
      const notes = generateAccompanimentNotes(newEvents, doc.accompanimentPatternId, doc.timeSignature, doc.bpm);
      // 有名進行への差し替えは、ロックしていた小節とは無関係な別のコード進行になるため、
      // 古いlockedMeasuresを残すと、タブ1（雰囲気生成）に戻って再生成した際に
      // mergeLockedMeasureEventsが「ロック対象」としてこの無関係なコードを
      // 保護してしまう。差し替え時にロックも一緒にクリアする。
      updateCurrentSection((s) => ({
        ...s,
        chordEvents: newEvents,
        lockedMeasures: [],
        tracks: { ...s.tracks, accompaniment: notes, melody: [] },
      }));
    },
    [measureCount, doc.generationSettings.harmonicRhythm, doc.accompanimentPatternId, doc.timeSignature, doc.bpm, updateCurrentSection],
  );

  const regenerateAccompanimentFromEvents = useCallback(
    (events: ChordEvent[]) => {
      const notes = generateAccompanimentNotes(events, doc.accompanimentPatternId, doc.timeSignature, doc.bpm);
      updateCurrentSection((s) => ({ ...s, chordEvents: events, tracks: { ...s.tracks, accompaniment: notes } }));
    },
    [doc.accompanimentPatternId, doc.timeSignature, doc.bpm, updateCurrentSection],
  );

  const applyFancier = useCallback(() => {
    regenerateAccompanimentFromEvents(adjustMakeFancierEvents(chordEvents));
  }, [chordEvents, regenerateAccompanimentFromEvents]);

  const applyBrighter = useCallback(() => {
    regenerateAccompanimentFromEvents(adjustMakeBrighterEvents(chordEvents));
  }, [chordEvents, regenerateAccompanimentFromEvents]);

  const generateDrums = useCallback(
    (patternId: DrumPatternId, withFillIn: boolean) => {
      const notes = generateDrumPattern(patternId, currentSection.measureCount, doc.timeSignature, withFillIn);
      updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, drums: notes } }));
    },
    [currentSection.measureCount, doc.timeSignature, updateCurrentSection],
  );

  const clearDrums = useCallback(() => {
    updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, drums: [] } }));
  }, [updateCurrentSection]);

  const generateCounterMelodyAction = useCallback(() => {
    const notes = generateCounterMelody(melodyNotes, chordEvents);
    updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, 'counter-melody': notes } }));
  }, [melodyNotes, chordEvents, updateCurrentSection]);

  const clearCounterMelody = useCallback(() => {
    updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, 'counter-melody': [] } }));
  }, [updateCurrentSection]);

  const generateBassLineAction = useCallback(() => {
    const notes = generateBassLine(chordEvents, doc.timeSignature, doc.bpm);
    updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, bass: notes } }));
  }, [chordEvents, doc.timeSignature, doc.bpm, updateCurrentSection]);

  const clearBassLine = useCallback(() => {
    updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, bass: [] } }));
  }, [updateCurrentSection]);

  const raiseAccompanimentOctave = useCallback(() => {
    updateCurrentSection((s) => ({
      ...s,
      tracks: { ...s.tracks, accompaniment: raiseTrackByOctave(s.tracks.accompaniment ?? []) },
    }));
  }, [updateCurrentSection]);

  const generateSongStructureAction = useCallback(
    (presetId: SongStructurePresetId) => {
      const newSections = buildSongStructure(
        presetId,
        doc.moodTagId,
        doc.bpm,
        doc.timeSignature,
        doc.accompanimentPatternId,
        doc.generationSettings.harmonicRhythm,
      );
      commitDoc((d) => ({ ...d, sections: newSections, currentSectionId: newSections[0].id }));
      setLastGeneratedSource('song');
    },
    [doc.moodTagId, doc.bpm, doc.timeSignature, doc.accompanimentPatternId, doc.generationSettings.harmonicRhythm, commitDoc],
  );

  const nextChordCandidates = useMemo<NextChordCandidate[]>(() => {
    if (chordEvents.length === 0) return [];
    const progression = chordEventsToProgression(chordEvents);
    const lastChord = progression[progression.length - 1];
    const { pitchClass, isMinor } = detectKeyFromProgression(progression);
    const ticksPerMeasure = ticksPerMeasureOf(doc.timeSignature);
    const nextMeasureIndex = getMeasureIndexForTick(getTotalDurationTicks(chordEvents), ticksPerMeasure);
    return suggestNextChords(lastChord, pitchClass, isMinor, nextMeasureIndex);
  }, [chordEvents, doc.timeSignature]);

  const appendNextChord = useCallback(
    (candidate: NextChordCandidate) => {
      updateCurrentSection((s) => {
        const ticksPerMeasure = ticksPerMeasureOf(doc.timeSignature);
        const startTick = getTotalDurationTicks(s.chordEvents);
        const newEvent = createChordEvent(candidate.chord, startTick, ticksPerMeasure);
        const newEvents = [...s.chordEvents, newEvent];
        const notes = generateAccompanimentNotes(newEvents, doc.accompanimentPatternId, doc.timeSignature, doc.bpm);
        return {
          ...s,
          measureCount: s.measureCount + 1,
          chordEvents: newEvents,
          tracks: { ...s.tracks, accompaniment: notes },
        };
      });
    },
    [updateCurrentSection, doc.accompanimentPatternId, doc.timeSignature, doc.bpm],
  );

  const setMelodyNotes = useCallback(
    (notes: MidiNoteEvent[]) => {
      updateCurrentSection((s) => ({ ...s, tracks: { ...s.tracks, melody: notes } }));
    },
    [updateCurrentSection],
  );

  const toggleMelodyNote = useCallback(
    (pitch: number, clickedTick: number, newNoteDurationTicks: number) => {
      updateCurrentSection((s) => {
        const prev = s.tracks.melody ?? [];
        const hitIndex = prev.findIndex(
          (n) => n.pitch === pitch && clickedTick >= n.startTick && clickedTick < n.startTick + n.durationTicks,
        );

        if (hitIndex >= 0) {
          const nextMelody = prev.filter((_, i) => i !== hitIndex);
          return { ...s, tracks: { ...s.tracks, melody: nextMelody } };
        }

        const newNote: MidiNoteEvent = {
          track: 'melody',
          pitch,
          startTick: clickedTick,
          durationTicks: newNoteDurationTicks,
          velocity: 95,
        };
        const newNoteEnd = newNote.startTick + newNote.durationTicks;
        const withoutOverlaps = prev.filter(
          (n) => n.pitch !== pitch || n.startTick + n.durationTicks <= newNote.startTick || n.startTick >= newNoteEnd,
        );
        const nextMelody = [...withoutOverlaps, newNote].sort((a, b) => a.startTick - b.startTick);
        return { ...s, tracks: { ...s.tracks, melody: nextMelody } };
      });
    },
    [updateCurrentSection],
  );

  const exportMidi = useCallback(() => {
    const bytes =
      doc.sections.length > 1
        ? buildStandardMidiFileFromSections(doc.sections, doc.bpm, doc.timeSignature)
        : buildStandardMidiFile({ accompanimentNotes, melodyNotes, bpm: doc.bpm, timeSignature: doc.timeSignature });
    const filename = buildMidiFileName(doc.moodTagId, doc.bpm);
    downloadMidiFile(bytes, filename);
  }, [doc.sections, accompanimentNotes, melodyNotes, doc.bpm, doc.timeSignature, doc.moodTagId]);

  // --- プロジェクト管理（新規作成・切替・削除・エクスポート/インポート） ---

  const resetHistory = useCallback(() => {
    pastRef.current = [];
    futureRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
  }, []);

  const openDocument = useCallback(
    (next: ProjectDocument) => {
      resetHistory();
      docRef.current = next;
      setDocState(next);
      setCurrentProjectId(next.id);
    },
    [resetHistory],
  );

  const newProject = useCallback(() => {
    openDocument(createNewProjectDocument('新しいプロジェクト'));
  }, [openDocument]);

  const listProjects = useCallback((): ProjectSummary[] => {
    return [...loadProjectIndex()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, []);

  const switchProject = useCallback(
    (id: string) => {
      const target = loadProject(id);
      if (!target) return;
      openDocument(target);
    },
    [openDocument],
  );

  const deleteProjectById = useCallback(
    (id: string) => {
      deleteProjectFromStorage(id);
      if (id !== docRef.current.id) return;
      const remaining = [...loadProjectIndex()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      const fallback = remaining.length > 0 ? loadProject(remaining[0].id) : null;
      openDocument(fallback ?? createNewProjectDocument());
    },
    [openDocument],
  );

  const exportProject = useCallback(() => {
    downloadProjectAsJsonFile(docRef.current);
  }, []);

  const importProjectFile = useCallback(
    async (file: File) => {
      const imported = await parseProjectFromFile(file);
      saveProject(imported);
      openDocument(imported);
    },
    [openDocument],
  );

  const value = useMemo<ProjectContextValue>(
    () => ({
      projectId: doc.id,
      title: doc.title,
      setTitle,
      moodTagId: doc.moodTagId,
      setMoodTagId,
      bpm: doc.bpm,
      setBpm,
      timeSignature: doc.timeSignature,
      setTimeSignature,
      accompanimentPatternId: doc.accompanimentPatternId,
      setAccompanimentPatternId,
      measureCount,
      setMeasureCount,
      generationSettings: doc.generationSettings,
      setGenerationSettings,
      chordEvents,
      lockedMeasures,
      toggleMeasureLock,
      accompanimentNotes,
      melodyNotes,
      bassNotes,
      counterMelodyNotes,
      drumNotes,
      hasGenerated,
      sections: doc.sections,
      currentSectionId: doc.currentSectionId,
      currentSection,
      selectSection,
      addSection,
      duplicateSection,
      moveSection,
      deleteSection,
      activeTab,
      setActiveTab,
      lastGeneratedSource,
      setLastGeneratedSource,
      generateSongStructure: generateSongStructureAction,
      nextChordCandidates,
      appendNextChord,
      generateDrums,
      clearDrums,
      generateCounterMelody: generateCounterMelodyAction,
      clearCounterMelody,
      generateBassLine: generateBassLineAction,
      clearBassLine,
      raiseAccompanimentOctave,
      generateFromMood,
      generateFromFamousProgression,
      applyFancier,
      applyBrighter,
      setMelodyNotes,
      toggleMelodyNote,
      exportMidi,
      canUndo,
      canRedo,
      undo,
      redo,
      autosaveStatus,
      lastSavedAt,
      newProject,
      listProjects,
      switchProject,
      deleteProjectById,
      exportProject,
      importProjectFile,
    }),
    [
      doc.id,
      doc.title,
      setTitle,
      doc.moodTagId,
      setMoodTagId,
      doc.bpm,
      setBpm,
      doc.timeSignature,
      setTimeSignature,
      doc.accompanimentPatternId,
      setAccompanimentPatternId,
      measureCount,
      setMeasureCount,
      doc.generationSettings,
      setGenerationSettings,
      chordEvents,
      lockedMeasures,
      toggleMeasureLock,
      accompanimentNotes,
      melodyNotes,
      bassNotes,
      counterMelodyNotes,
      drumNotes,
      hasGenerated,
      doc.sections,
      doc.currentSectionId,
      currentSection,
      selectSection,
      addSection,
      duplicateSection,
      moveSection,
      deleteSection,
      activeTab,
      lastGeneratedSource,
      generateSongStructureAction,
      nextChordCandidates,
      appendNextChord,
      generateDrums,
      clearDrums,
      generateCounterMelodyAction,
      clearCounterMelody,
      generateBassLineAction,
      clearBassLine,
      raiseAccompanimentOctave,
      generateFromMood,
      generateFromFamousProgression,
      applyFancier,
      applyBrighter,
      setMelodyNotes,
      toggleMelodyNote,
      exportMidi,
      canUndo,
      canRedo,
      undo,
      redo,
      autosaveStatus,
      lastSavedAt,
      newProject,
      listProjects,
      switchProject,
      deleteProjectById,
      exportProject,
      importProjectFile,
    ],
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error('useProject must be used within ProjectProvider');
  return ctx;
}
