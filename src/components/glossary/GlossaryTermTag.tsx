import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HelpCircle } from 'lucide-react';
import { getGlossaryTermById } from '@/data';

export interface GlossaryTermTagProps {
  termId: string;
  children: ReactNode;
}

/**
 * DTM・バンド用語を文中に埋め込むためのタグ。点線の下線＋「?」バッジをつけ、
 * クリック（モバイルでも確実に動くようホバーではなくクリックで開閉）すると
 * 「一言でいうと／吹奏楽に例えると／DAWでの操作・効果」の3点セットの
 * ポップオーバーを表示する。
 */
export default function GlossaryTermTag({ termId, children }: GlossaryTermTagProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const term = getGlossaryTermById(termId);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onClickOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  if (!term) {
    // 未登録の用語IDが指定された場合でも画面を壊さないよう、装飾なしでそのまま表示する。
    return <>{children}</>;
  }

  return (
    <span className="glossary-term-wrapper relative inline-block" ref={wrapperRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="glossary-term inline-flex items-center gap-0.5 text-cyan-300 hover:text-cyan-200"
        aria-expanded={open}
      >
        {children}
        <HelpCircle size={12} className="shrink-0 opacity-70" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-72 max-w-[85vw] rounded-lg border border-surface-700 bg-surface-900 p-3 text-sm shadow-xl">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-bold text-slate-100">
              {term.term} <span className="text-xs font-normal text-slate-500">（{term.reading}）</span>
            </span>
            <span className="rounded-full bg-surface-800 px-2 py-0.5 text-[10px] text-slate-400">{term.category}</span>
          </div>
          <dl className="space-y-1.5">
            <div>
              <dt className="text-xs font-semibold text-cyan-accent">一言でいうと</dt>
              <dd className="text-slate-300">{term.shortMeaning}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-amber-accent">吹奏楽に例えると</dt>
              <dd className="text-slate-300">{term.windBandAnalogy}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-400">DAWでの操作・効果</dt>
              <dd className="text-slate-300">{term.dawUsage}</dd>
            </div>
          </dl>
        </div>
      )}
    </span>
  );
}
