import { useEffect, useRef } from 'react';

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

export interface AdSlotProps {
  /** AdSenseダッシュボードで作成した広告ユニットのスロットID。 */
  slotId: string;
  className?: string;
}

/**
 * Google AdSenseの手動広告ユニット枠。
 * ベースのAdSenseスクリプト自体はindex.htmlに静的に埋め込まれている
 * （所有権確認クローラが検出できるよう、JavaScriptでの動的挿入にしていない）ため、
 * ここではその広告ユニットをpushするだけでよい。
 * VITE_ADSENSE_CLIENT_ID または slotId が未設定の場合は何も表示しない
 * （自動広告のみ使う場合、空のdata-ad-slotを出すとAdSenseが不正な形式とみなすため）。
 */
export default function AdSlot({ slotId, className }: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !slotId) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 広告ブロッカー等で失敗しても、アプリ本体には影響させない。
    }
  }, [clientId, slotId]);

  if (!clientId || !slotId) return null;

  return (
    <ins
      ref={insRef}
      className={`adsbygoogle block ${className ?? ''}`}
      style={{ display: 'block' }}
      data-ad-client={clientId}
      data-ad-slot={slotId}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}
