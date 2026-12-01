import { useState } from 'react';
import { BookOpen, Coffee, MessageSquareHeart, Scale } from 'lucide-react';
import LegalModal from '@/components/legal/LegalModal';
import FeedbackModal from '@/components/feedback/FeedbackModal';
import AdSlot from '@/components/ads/AdSlot';

type LegalTab = 'terms' | 'privacy' | 'disclaimer';

/**
 * 画面最下部の共通フッター。
 * 規約・プライバシーポリシー・フィードバックへのリンクに加え、
 * VITE_DONATION_URL / VITE_ADSENSE_CLIENT_ID が設定されている場合のみ、
 * 投げ銭リンク・広告枠をそれぞれ表示する（未設定時は何も表示しない）。
 * 自動広告（Auto ads）はVITE_ADSENSE_FOOTER_SLOT_IDの有無に関わらず、
 * index.htmlに静的に埋め込まれたAdSenseスクリプトとVITE_ADSENSE_CLIENT_IDの
 * 設定だけで有効化される（詳細はindex.htmlのコメント参照）。
 */
export default function Footer() {
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const donationUrl = import.meta.env.VITE_DONATION_URL;

  return (
    <footer className="border-t border-surface-700 bg-surface-900 px-3 py-3 sm:px-4">
      <AdSlot slotId={import.meta.env.VITE_ADSENSE_FOOTER_SLOT_ID ?? ''} className="mb-3" />

      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
        {/* 作曲ガイドはビルド時に静的HTMLとして出力される別ページ（guide/plugin.ts） */}
        <a href="./guide/" className="flex items-center gap-1 text-cyan-accent hover:brightness-110">
          <BookOpen size={12} />
          作曲ガイド
        </a>
        <button type="button" onClick={() => setIsFeedbackOpen(true)} className="flex items-center gap-1 hover:text-slate-300">
          <MessageSquareHeart size={12} />
          フィードバック
        </button>
        <button type="button" onClick={() => setLegalTab('terms')} className="flex items-center gap-1 hover:text-slate-300">
          <Scale size={12} />
          利用規約
        </button>
        <button type="button" onClick={() => setLegalTab('privacy')} className="hover:text-slate-300">
          プライバシーポリシー
        </button>
        <button type="button" onClick={() => setLegalTab('disclaimer')} className="hover:text-slate-300">
          免責事項
        </button>
        {donationUrl && (
          <a
            href={donationUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-amber-accent hover:brightness-110"
          >
            <Coffee size={12} />
            開発者を応援する
          </a>
        )}
      </div>

      {/* keyにlegalTabを使い、押したリンクが変わるたびに内部state(表示中タブ)を作り直して
          正しいタブで開くようにする（単にpropを渡すだけだと、一度マウント済みの
          コンポーネントはinitialTabの変更時にuseStateを再初期化してくれないため）。 */}
      <LegalModal key={legalTab} open={legalTab !== null} initialTab={legalTab ?? 'terms'} onClose={() => setLegalTab(null)} />
      <FeedbackModal open={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </footer>
  );
}
