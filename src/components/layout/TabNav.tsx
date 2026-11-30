import { BookOpenText, Gauge, Layers, Music4 } from 'lucide-react';
import { useProject } from '@/contexts/ProjectContext';
import type { TabKey } from '@/types';

const TABS: { key: TabKey; label: string; icon: typeof Music4 }[] = [
  { key: 'construction', label: '構成・土台', icon: Music4 },
  { key: 'parts', label: 'パート・フレーズ', icon: Layers },
  { key: 'balance', label: 'バランス診断', icon: Gauge },
  { key: 'daw', label: 'DAW連携・用語辞典', icon: BookOpenText },
];

/**
 * 4タブはいつでも自由に切り替えられる（直線ウィザードのようなロックは行わない）。
 * データが未生成の場合の案内は各タブ内のコンポーネントが個別に表示する。
 */
export default function TabNav() {
  const { activeTab, setActiveTab } = useProject();

  return (
    <nav className="flex overflow-x-auto border-b border-surface-700 bg-surface-900">
      {TABS.map(({ key, label, icon: Icon }) => {
        const isActive = activeTab === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`flex min-h-[48px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition ${
              isActive
                ? 'border-cyan-accent text-cyan-accent'
                : 'border-transparent text-slate-400 hover:bg-surface-800 hover:text-slate-200'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
