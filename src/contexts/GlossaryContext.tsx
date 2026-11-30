import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { GlossaryTerm } from '@/types';
import { GLOSSARY_TERMS } from '@/data';
import {
  addCustomGlossaryTerm,
  deleteCustomGlossaryTerm,
  getCustomGlossaryTerms,
  updateCustomGlossaryTerm,
} from '@/lib/storage/personalLibraryStorage';

interface GlossaryContextValue {
  isDictionaryOpen: boolean;
  openDictionary: () => void;
  closeDictionary: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  /** 組み込み用語＋Myカスタム用語をあわせた検索結果。 */
  filteredTerms: GlossaryTerm[];
  /** 全用語（フィルター前）。比較マップ等、用語リストそのものが必要な箇所で使う。 */
  allTerms: GlossaryTerm[];

  /** 辞典を開き、指定IDの用語を検索・フィルターなしで即座に展開表示する（比較マップ・関連用語クロスリンク用）。 */
  openDictionaryForTerm: (id: string) => void;
  /** openDictionaryForTermで指定された、展開表示すべき用語ID（消費後はnullに戻す）。 */
  focusTermId: string | null;
  clearFocusTerm: () => void;

  /** Myカスタム用語帳（Phase D）。 */
  customTerms: GlossaryTerm[];
  addCustomTerm: (term: GlossaryTerm) => void;
  updateCustomTerm: (id: string, term: GlossaryTerm) => void;
  deleteCustomTerm: (id: string) => void;
  refreshCustomTerms: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [isDictionaryOpen, setIsDictionaryOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customTerms, setCustomTerms] = useState<GlossaryTerm[]>(() => getCustomGlossaryTerms());
  const [focusTermId, setFocusTermId] = useState<string | null>(null);

  const allTerms = useMemo(() => [...GLOSSARY_TERMS, ...customTerms], [customTerms]);

  const filteredTerms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allTerms;
    return allTerms.filter(
      (t) =>
        t.term.toLowerCase().includes(q) ||
        t.reading.toLowerCase().includes(q) ||
        t.shortMeaning.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.readingAliases ?? []).some((alias) => alias.toLowerCase().includes(q)),
    );
  }, [allTerms, searchQuery]);

  const refreshCustomTerms = useCallback(() => {
    setCustomTerms(getCustomGlossaryTerms());
  }, []);

  const addCustomTerm = useCallback((term: GlossaryTerm) => {
    addCustomGlossaryTerm(term);
    refreshCustomTerms();
  }, [refreshCustomTerms]);

  const updateCustomTerm = useCallback((id: string, term: GlossaryTerm) => {
    updateCustomGlossaryTerm(id, term);
    refreshCustomTerms();
  }, [refreshCustomTerms]);

  const deleteCustomTerm = useCallback((id: string) => {
    deleteCustomGlossaryTerm(id);
    refreshCustomTerms();
  }, [refreshCustomTerms]);

  const value: GlossaryContextValue = {
    isDictionaryOpen,
    openDictionary: () => setIsDictionaryOpen(true),
    closeDictionary: () => setIsDictionaryOpen(false),
    searchQuery,
    setSearchQuery,
    filteredTerms,
    allTerms,
    openDictionaryForTerm: (id: string) => {
      setSearchQuery('');
      setFocusTermId(id);
      setIsDictionaryOpen(true);
    },
    focusTermId,
    clearFocusTerm: () => setFocusTermId(null),
    customTerms,
    addCustomTerm,
    updateCustomTerm,
    deleteCustomTerm,
    refreshCustomTerms,
  };

  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
}

export function useGlossary(): GlossaryContextValue {
  const ctx = useContext(GlossaryContext);
  if (!ctx) throw new Error('useGlossary must be used within GlossaryProvider');
  return ctx;
}
