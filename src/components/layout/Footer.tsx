import { useState } from 'react';
import { BookOpen, Coffee, MessageSquareHeart, Scale, Wrench } from 'lucide-react';
import FeedbackModal from '@/components/feedback/FeedbackModal';
import AdSlot from '@/components/ads/AdSlot';

/**
 * 画面最下部の共通フッター。
 * 作曲ガイド・運営者情報・規約類（いずれもビルド時に静的HTMLとして出力される別ページ:
 * guide/plugin.ts）へのリンクとフィードバックに加え、
 * VITE_DONATION_URL / VITE_ADSENSE_CLIENT_ID が設定されている場合のみ、
 * 投げ銭リンク・広告枠をそれぞれ表示する（未設定時は何も表示しない）。
 * 規約類はアプリ内モーダルではなく静的ページにしている。検索エンジンや AdSense の
 * 審査クローラーが JavaScript を実行しなくても読めるようにするため。
 */
export default function Footer() {
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
  const donationUrl = import.meta.env.VITE_DONATION_URL;

  return (
    <footer className="border-t border-surface-700 bg-surface-900 px-3 py-3 sm:px-4">
      <AdSlot slotId={import.meta.env.VITE_ADSENSE_FOOTER_SLOT_ID ?? ''} className="mb-3" />

      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] text-slate-500">
        <a href="./guide/" className="flex items-center gap-1 text-cyan-accent hover:brightness-110">
          <BookOpen size={12} />
          作曲ガイド
        </a>
        <a href="./tools/" className="flex items-center gap-1 text-cyan-accent hover:brightness-110">
          <Wrench size={12} />
          便利ツール
        </a>
        <button type="button" onClick={() => setIsFeedbackOpen(true)} className="flex items-center gap-1 hover:text-slate-300">
          <MessageSquareHeart size={12} />
          フィードバック
        </button>
        <a href="./about/" className="hover:text-slate-300">
          運営者情報
        </a>
        <a href="./terms/" className="flex items-center gap-1 hover:text-slate-300">
          <Scale size={12} />
          利用規約・免責事項
        </a>
        <a href="./privacy/" className="hover:text-slate-300">
          プライバシーポリシー
        </a>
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

      <FeedbackModal open={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
    </footer>
  );
}
