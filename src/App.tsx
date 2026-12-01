import { Suspense, lazy, useState } from 'react';
import { ProjectProvider, useProject } from '@/contexts/ProjectContext';
import { PlaybackProvider } from '@/contexts/PlaybackContext';
import { GlossaryProvider } from '@/contexts/GlossaryContext';
import Header from '@/components/layout/Header';
import TabNav from '@/components/layout/TabNav';
import SectionStrip from '@/components/layout/SectionStrip';
import Footer from '@/components/layout/Footer';
import GlossaryDictionaryModal from '@/components/glossary/GlossaryDictionaryModal';
import OnboardingBanner from '@/components/onboarding/OnboardingBanner';
import { getHasVisited } from '@/lib/storage/onboarding';
// Tab1は起動直後に必ず表示するため通常importのまま保持し、Tab2〜4はバンドルサイズ対策として
// 実際にそのタブへ切り替えられた時点で初めて読み込む（React.lazy）。
import Tab1Construction from '@/pages/Tab1Construction';

const Tab2Parts = lazy(() => import('@/pages/Tab2Parts'));
const Tab3Balance = lazy(() => import('@/pages/Tab3Balance'));
const Tab4DawGlossary = lazy(() => import('@/pages/Tab4DawGlossary'));

function TabLoadingFallback() {
  return <div className="p-6 text-center text-sm text-slate-500">読み込んでいます…</div>;
}

function TabSwitcher() {
  const { activeTab } = useProject();
  switch (activeTab) {
    case 'construction':
      return <Tab1Construction />;
    case 'parts':
      return (
        <Suspense fallback={<TabLoadingFallback />}>
          <Tab2Parts />
        </Suspense>
      );
    case 'balance':
      return (
        <Suspense fallback={<TabLoadingFallback />}>
          <Tab3Balance />
        </Suspense>
      );
    case 'daw':
      return (
        <Suspense fallback={<TabLoadingFallback />}>
          <Tab4DawGlossary />
        </Suspense>
      );
    default:
      return <Tab1Construction />;
  }
}

function Shell() {
  const [isGuideOpen, setIsGuideOpen] = useState(() => !getHasVisited());

  return (
    <div className="flex min-h-screen flex-col bg-surface-950 text-slate-100">
      <Header onOpenGuide={() => setIsGuideOpen(true)} />
      <OnboardingBanner open={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
      <TabNav />
      <SectionStrip />
      <main className="flex-1 overflow-y-auto">
        <TabSwitcher />
      </main>
      <Footer />
      <GlossaryDictionaryModal />
    </div>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <PlaybackProvider>
        <GlossaryProvider>
          <Shell />
        </GlossaryProvider>
      </PlaybackProvider>
    </ProjectProvider>
  );
}
