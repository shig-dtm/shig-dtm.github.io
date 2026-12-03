import { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink, Search, X } from 'lucide-react';
import { useGlossary } from '@/contexts/GlossaryContext';
import { guideHref } from '@/data/guideLinks';
import type { GlossaryCategory, GlossaryGenre, GlossaryTerm } from '@/types';

const CATEGORIES: GlossaryCategory[] = [
  'Kawaii Future Bass',
  '曲構成・展開',
  'EDMサウンド・演出',
  'バンド奏法・リズム',
  'リズム・演奏',
  'ミックス・DAW操作',
  'ミックス・エフェクト',
  '打ち込み',
  '構成・アレンジ',
];

const GENRES: GlossaryGenre[] = ['EDM', 'バンド', 'DTM共通'];

/** term.genreが未指定の既存用語は「DTM共通」相当として扱う（後方互換）。 */
function effectiveGenres(term: GlossaryTerm): GlossaryGenre[] {
  return term.genre ?? ['DTM共通'];
}

export default function GlossaryDictionaryModal() {
  const { isDictionaryOpen, closeDictionary, searchQuery, setSearchQuery, filteredTerms, allTerms, focusTermId, clearFocusTerm } =
    useGlossary();
  const [categoryFilter, setCategoryFilter] = useState<GlossaryCategory | 'all'>('all');
  const [genreFilter, setGenreFilter] = useState<GlossaryGenre | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const termRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const termById = useMemo(() => new Map(allTerms.map((t) => [t.id, t])), [allTerms]);

  // 比較マップ・関連用語タグからの「この用語を直接開く」要求に応える。
  // フィルターで隠れてしまわないよう、絞り込みを一旦すべて解除してから展開・スクロールする。
  useEffect(() => {
    if (!focusTermId || !isDictionaryOpen) return;
    setCategoryFilter('all');
    setGenreFilter('all');
    setExpandedId(focusTermId);
    const raf = requestAnimationFrame(() => {
      termRefs.current.get(focusTermId)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    return () => cancelAnimationFrame(raf);
  }, [focusTermId, isDictionaryOpen]);

  if (!isDictionaryOpen) return null;

  const visibleTerms = filteredTerms.filter(
    (t) =>
      (categoryFilter === 'all' || t.category === categoryFilter) &&
      (genreFilter === 'all' || effectiveGenres(t).includes(genreFilter)),
  );

  const jumpToTerm = (id: string) => {
    if (!termById.has(id)) return;
    setSearchQuery('');
    setCategoryFilter('all');
    setGenreFilter('all');
    setExpandedId(id);
    requestAnimationFrame(() => {
      termRefs.current.get(id)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  };

  const handleClose = () => {
    clearFocusTerm();
    closeDictionary();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={handleClose}
      role="presentation"
    >
      <div
        className="flex h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-surface-900 shadow-2xl sm:h-[80vh] sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between border-b border-surface-700 p-4">
          <h2 className="text-lg font-bold text-slate-100">DTM・バンド・EDM用語辞典</h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="閉じる"
            className="rounded-full p-1.5 text-slate-400 hover:bg-surface-800"
          >
            <X size={20} />
          </button>
        </div>

        <div className="border-b border-surface-700 p-3">
          <div className="relative mb-2">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="用語を検索（例: ブレイク、Drop、EQ...）"
              className="w-full rounded-lg border border-surface-700 bg-surface-800 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-accent focus:outline-none"
            />
          </div>

          <div className="mb-1.5 flex flex-wrap gap-1.5">
            <span className="self-center pr-0.5 text-[10px] font-semibold text-slate-500">ジャンル:</span>
            <FilterChip label="すべて" active={genreFilter === 'all'} onClick={() => setGenreFilter('all')} />
            {GENRES.map((g) => (
              <FilterChip key={g} label={g} active={genreFilter === g} onClick={() => setGenreFilter(g)} />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="self-center pr-0.5 text-[10px] font-semibold text-slate-500">カテゴリ:</span>
            <FilterChip label="すべて" active={categoryFilter === 'all'} onClick={() => setCategoryFilter('all')} />
            {CATEGORIES.map((c) => (
              <FilterChip key={c} label={c} active={categoryFilter === c} onClick={() => setCategoryFilter(c)} />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {visibleTerms.length === 0 ? (
            <p className="p-6 text-center text-sm text-slate-500">該当する用語が見つかりませんでした。</p>
          ) : (
            <div className="space-y-2">
              {visibleTerms.map((term) => {
                const expanded = expandedId === term.id;
                return (
                  <div
                    key={term.id}
                    ref={(el) => {
                      if (el) termRefs.current.set(term.id, el);
                      else termRefs.current.delete(term.id);
                    }}
                    className={`rounded-xl border bg-surface-800/50 transition ${
                      expanded ? 'border-cyan-accent' : 'border-surface-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : term.id)}
                      className="flex w-full items-center justify-between gap-2 p-3 text-left"
                    >
                      <span>
                        <span className="font-semibold text-slate-100">{term.term}</span>
                        <span className="ml-2 text-xs text-slate-500">{term.reading}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1">
                        {effectiveGenres(term).map((g) => (
                          <span
                            key={g}
                            className="rounded-full bg-surface-900 px-2 py-0.5 text-[10px] text-slate-400"
                          >
                            {g}
                          </span>
                        ))}
                      </span>
                    </button>
                    {expanded && (
                      <dl className="space-y-2 border-t border-surface-700 p-3 text-sm">
                        <div>
                          <dt className="text-xs font-semibold text-cyan-accent">一言でいうと</dt>
                          <dd className="text-slate-300">{term.shortMeaning}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-amber-accent">やさしく言うと</dt>
                          <dd className="text-slate-300">{term.plainExplanation}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-semibold text-slate-400">DAWでの操作・効果</dt>
                          <dd className="text-slate-300">{term.dawUsage}</dd>
                        </div>
                        {term.relatedIds && term.relatedIds.length > 0 && (
                          <div>
                            <dt className="mb-1 text-xs font-semibold text-slate-400">関連用語</dt>
                            <dd className="flex flex-wrap gap-1.5">
                              {term.relatedIds
                                .map((rid) => termById.get(rid))
                                .filter((t): t is GlossaryTerm => Boolean(t))
                                .map((related) => (
                                  <button
                                    key={related.id}
                                    type="button"
                                    onClick={() => jumpToTerm(related.id)}
                                    className="rounded-full bg-surface-900 px-2.5 py-1 text-xs font-semibold text-cyan-accent hover:bg-surface-700"
                                  >
                                    {related.term}
                                  </button>
                                ))}
                            </dd>
                          </div>
                        )}
                        {/* 用語の内容を詳しく扱う作曲ガイド記事がある場合だけ、控えめなテキストリンクを出す */}
                        {term.guidePath && (
                          <div>
                            <a
                              href={guideHref(term.guidePath)}
                              target="_blank"
                              rel="noopener"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-accent hover:underline"
                            >
                              作曲ガイドで詳しく読む
                              <ExternalLink size={12} />
                            </a>
                          </div>
                        )}
                      </dl>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
        active ? 'bg-cyan-accent text-surface-950' : 'bg-surface-800 text-slate-300'
      }`}
    >
      {label}
    </button>
  );
}
