import { useEffect, useRef } from 'react';
import { loadAdSenseScript } from '@/lib/ads/loadAdSense';

export interface AdSlotProps {
  /** AdSenseダッシュボードで作成した広告ユニットのスロットID。 */
  slotId: string;
  className?: string;
}

/**
 * Google AdSenseの広告枠。
 * VITE_ADSENSE_CLIENT_ID（パブリッシャーID）が未設定の場合は何も表示しない
 * （広告申請・審査が済んでいない間も、壊れた広告枠を表示しないようにするため）。
 */
export default function AdSlot({ slotId, className }: AdSlotProps) {
  const insRef = useRef<HTMLModElement>(null);
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    const ok = loadAdSenseScript();
    if (!ok) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 広告ブロッカー等で失敗しても、アプリ本体には影響させない。
    }
  }, [clientId]);

  if (!clientId) return null;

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
