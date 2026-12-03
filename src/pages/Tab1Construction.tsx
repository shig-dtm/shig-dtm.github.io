import { useEffect, useState } from 'react';
import { BookOpen, ListMusic, Music2, Sparkles, X } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import { clearDeepLinkParams, initialDeepLink } from '@/lib/deepLink';
import MoodGenerateTab from '@/components/step1/MoodGenerateTab';
import SongStructureTab from '@/components/step1/SongStructureTab';
import FamousProgressionTab from '@/components/step1/FamousProgressionTab';

type SourceTab = 'mood' | 'song' | 'famous';

/**
 * Tab1: 構成・土台。
 * 「雰囲気から自動生成」「有名進行から生成」「1曲構成」の3サブタブを切り替えるコンテナ。
 * どちらのタブで直近に土台（コード進行）を生成したかは ProjectContext の
 * lastGeneratedSource で一元管理する（他タブへ移動して戻ってきても消えない）。
 * このコンポーネント外（初回ガイドの「まずはお試し」等）から生成がトリガーされた場合も、
 * lastGeneratedSourceの変化に追従して対応するサブタブを自動で表示する。
 * 作曲ガイドの記事から ?progression= / ?mood= 付きで開かれた場合は、該当サブタブを開き
 * 進行・雰囲気を選んだ状態にして案内を出す（lib/deepLink.ts）。生成はユーザーが押すまで行わない。
 */
export default function Tab1Construction() {
  const [activeSubTab, setActiveSubTab] = useState<SourceTab>(initialDeepLink?.kind === 'famous' ? 'famous' : 'mood');
  const { lastGeneratedSource, setLastGeneratedSource, setMoodTagId } = useProject();
  const [deepLinkNotice, setDeepLinkNotice] = useState(initialDeepLink);

  useEffect(() => {
    if (initialDeepLink?.kind === 'mood') setMoodTagId(initialDeepLink.id);
    clearDeepLinkParams();
    // 起動時に一度だけ適用する（setMoodTagId の参照が変わっても再実行しない）
  }, []);

  useEffect(() => {
    if (lastGeneratedSource) {
      setActiveSubTab(lastGeneratedSource);
    }
  }, [lastGeneratedSource]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-3 sm:p-4">
      {deepLinkNotice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-cyan-accent/40 bg-cyan-accent/10 px-3 py-2.5 text-xs text-slate-200"
        >
          <BookOpen size={15} className="mt-0.5 shrink-0 text-cyan-accent" />
          <p className="flex-1 leading-relaxed">
            作曲ガイドの記事から開きました。<strong className="text-cyan-accent">「{deepLinkNotice.label}」</strong>
            を選んだ状態です。
            {deepLinkNotice.kind === 'famous' ? 'キーを選んで' : ''}「生成する」を押すと、コード進行と伴奏が作られます。
          </p>
          <button
            type="button"
            onClick={() => setDeepLinkNotice(null)}
            aria-label="案内を閉じる"
            className="shrink-0 rounded p-0.5 text-slate-400 hover:text-slate-200"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <div className="grid grid-cols-3 gap-2 rounded-xl border border-surface-700 bg-surface-900 p-1">
        <button
          type="button"
          onClick={() => setActiveSubTab('mood')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
            activeSubTab === 'mood' ? 'bg-cyan-accent text-surface-950' : 'text-slate-400 hover:bg-surface-800'
          }`}
        >
          <Sparkles size={15} />
          雰囲気から生成
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('famous')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
            activeSubTab === 'famous' ? 'bg-cyan-accent text-surface-950' : 'text-slate-400 hover:bg-surface-800'
          }`}
        >
          <Music2 size={15} />
          有名進行から生成
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab('song')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold transition sm:text-sm ${
            activeSubTab === 'song' ? 'bg-cyan-accent text-surface-950' : 'text-slate-400 hover:bg-surface-800'
          }`}
        >
          <ListMusic size={15} />
          1曲構成
        </button>
      </div>

      <div className={activeSubTab === 'mood' ? '' : 'hidden'}>
        <MoodGenerateTab
          showResult={lastGeneratedSource === 'mood'}
          onGenerated={() => setLastGeneratedSource('mood')}
        />
      </div>
      <div className={activeSubTab === 'famous' ? '' : 'hidden'}>
        <FamousProgressionTab
          showResult={lastGeneratedSource === 'famous'}
          onGenerated={() => setLastGeneratedSource('famous')}
        />
      </div>
      <div className={activeSubTab === 'song' ? '' : 'hidden'}>
        <SongStructureTab
          showResult={lastGeneratedSource === 'song'}
          onGenerated={() => setLastGeneratedSource('song')}
        />
      </div>
    </div>
  );
}
