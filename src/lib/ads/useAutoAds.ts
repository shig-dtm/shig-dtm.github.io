import { useEffect } from 'react';
import { loadAdSenseScript } from './loadAdSense';

/**
 * Google AdSenseの自動広告（Auto ads）を有効化するフック。
 * 自動広告はページ内の特定の広告枠（<ins>要素）を必要とせず、
 * ベースのAdSenseスクリプトをページに読み込むだけで、AdSense側の設定に
 * 応じて自動的に広告を挿入する。VITE_ADSENSE_CLIENT_ID が未設定の場合は何もしない。
 */
export function useAutoAds(): void {
  useEffect(() => {
    loadAdSenseScript();
  }, []);
}
