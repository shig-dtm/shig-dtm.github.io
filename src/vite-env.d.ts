/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Google Analytics (GA4) の測定ID。未設定なら解析を読み込まない。 */
  readonly VITE_GA_MEASUREMENT_ID?: string;
  /** Sentryのプロジェクト別DSN。未設定ならエラートラッキングを読み込まない。 */
  readonly VITE_SENTRY_DSN?: string;
  /** Google AdSenseのパブリッシャーID（例: ca-pub-xxxxxxxxxxxxxxxx）。未設定なら広告枠を表示しない。 */
  readonly VITE_ADSENSE_CLIENT_ID?: string;
  /** フッターに表示する広告ユニットのスロットID。AdSenseダッシュボードで広告ユニット作成後に発行される。 */
  readonly VITE_ADSENSE_FOOTER_SLOT_ID?: string;
  /** 開発者支援（投げ銭）の外部リンクURL。未設定ならボタンを表示しない。 */
  readonly VITE_DONATION_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
