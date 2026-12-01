import { useState } from 'react';
import { Scale, X } from 'lucide-react';

export interface LegalModalProps {
  open: boolean;
  onClose: () => void;
  /** どのタブを開いた状態で表示するか。省略時は利用規約。 */
  initialTab?: LegalTab;
}

type LegalTab = 'terms' | 'privacy' | 'disclaimer';

const APP_NAME = 'DTM作曲支援ラボ';
const CONTACT_EMAIL = 'dtm.sakkyoku.lab@gmail.com';
const LAST_UPDATED = '2026年12月1日';

/**
 * 利用規約・プライバシーポリシー・免責事項をまとめて表示するモーダル。
 * フッターの各リンクから、該当タブを開いた状態で呼び出される。
 *
 * 注意: ここに書かれている内容は一般的なひな形であり、法的な正確性を保証するものでは
 * ありません。実際に広告・課金・個人情報の取得などを本格的に開始する前には、
 * 専門家（弁護士等）によるレビューを受けることを推奨します。
 */
export default function LegalModal({ open, onClose, initialTab = 'terms' }: LegalModalProps) {
  const [tab, setTab] = useState<LegalTab>(initialTab);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-surface-900 p-4 pb-safe-bottom shadow-xl sm:rounded-2xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
            <Scale size={16} className="text-cyan-accent" />
            規約・ポリシー
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-surface-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 flex gap-2 rounded-xl border border-surface-700 bg-surface-950/40 p-1">
          {(
            [
              ['terms', '利用規約'],
              ['privacy', 'プライバシーポリシー'],
              ['disclaimer', '免責事項'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex-1 rounded-lg py-2 text-xs font-bold transition ${
                tab === key ? 'bg-cyan-accent text-surface-950' : 'text-slate-400 hover:bg-surface-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'terms' && <TermsContent />}
        {tab === 'privacy' && <PrivacyContent />}
        {tab === 'disclaimer' && <DisclaimerContent />}

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-surface-800 py-2.5 text-sm font-semibold text-slate-200 hover:bg-surface-700"
        >
          閉じる
        </button>
      </div>
    </div>
  );
}

function SectionHeading({ children }: { children: string }) {
  return <h3 className="mb-1 mt-3 text-sm font-bold text-cyan-accent first:mt-0">{children}</h3>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-xs leading-relaxed text-slate-300">{children}</p>;
}

function TermsContent() {
  return (
    <div className="space-y-2 text-xs text-slate-300">
      <P>最終更新日: {LAST_UPDATED}</P>
      <SectionHeading>第1条（本規約の適用）</SectionHeading>
      <P>
        本規約は、{APP_NAME}（以下「本アプリ」）の利用に関する条件を定めるものです。本アプリを利用した時点で、本規約に同意したものとみなします。
      </P>
      <SectionHeading>第2条（サービス内容）</SectionHeading>
      <P>
        本アプリは、コード進行・伴奏・メロディ等の自動生成、MIDIファイルの書き出し、用語辞典などの機能をブラウザ上で提供する無償のツールです。アカウント登録は不要で、作成したデータはお使いの端末のブラウザ内にのみ保存されます。
      </P>
      <SectionHeading>第3条（禁止事項）</SectionHeading>
      <P>
        本アプリの不正な改変・解析による第三者への攻撃、過度な自動アクセス（スクレイピング等によるサーバー・配信基盤への過負荷）、法令または公序良俗に反する利用を禁止します。
      </P>
      <SectionHeading>第4条（生成物の権利）</SectionHeading>
      <P>
        本アプリで生成されたコード進行・MIDIデータ等の創作物については、商用・非商用を問わず自由にご利用いただけます。ただし、既存の有名進行（王道進行等）そのものや、ジャンル・様式自体に関する第三者の権利関係について、本アプリは一切の保証を行いません。
      </P>
      <SectionHeading>第5条（知的財産権）</SectionHeading>
      <P>
        本アプリ自体のソースコード・デザイン・文章等の著作権は、開発者またはそれぞれの権利者に帰属します。公開リポジトリのライセンス表示がある場合はそれに従います。
      </P>
      <SectionHeading>第6条（サービスの変更・中断・終了）</SectionHeading>
      <P>開発者は、事前の予告なく本アプリの内容を変更し、または提供を中断・終了することがあります。これによりユーザーに生じた損害について、開発者は責任を負いません。</P>
      <SectionHeading>第7条（規約の変更）</SectionHeading>
      <P>本規約は、必要に応じて変更される場合があります。変更後の規約は、本アプリ上に表示された時点から効力を生じます。</P>
      <SectionHeading>第8条（準拠法・合意管轄）</SectionHeading>
      <P>本規約の解釈には日本法を準拠法とし、本アプリに関して生じた紛争については、開発者の住所地を管轄する裁判所を専属的合意管轄とします。</P>
    </div>
  );
}

function PrivacyContent() {
  return (
    <div className="space-y-2 text-xs text-slate-300">
      <P>最終更新日: {LAST_UPDATED}</P>
      <SectionHeading>1. 基本方針</SectionHeading>
      <P>
        本アプリはアカウント登録・ログイン機能を持たず、氏名・メールアドレス等の個人情報の入力を求めることはありません。作成したプロジェクトデータ（コード進行・メロディ等）は、お使いのブラウザのlocalStorageにのみ保存され、外部のサーバーへ送信されることはありません。
      </P>
      <SectionHeading>2. アクセス解析ツールについて</SectionHeading>
      <P>
        本アプリは、利用状況を把握し機能改善に役立てる目的で、Google Analytics（Google社提供）等のアクセス解析ツールを使用する場合があります。使用する場合、Cookie等を通じて、閲覧ページ・滞在時間・ブラウザ/デバイスの種類・おおよその地域（IPアドレスは匿名化処理）等の情報が収集され、Google社のプライバシーポリシーに基づき処理されます。個人を特定する情報は含まれません。
      </P>
      <SectionHeading>3. 広告配信について</SectionHeading>
      <P>
        本アプリは、運営維持のため、Google AdSense等の第三者配信の広告サービスを利用する場合があります。これらの広告配信事業者は、ユーザーの興味に応じた広告を表示するためにCookie（匿名化されたIDを含む）を使用することがあります。ブラウザの設定やGoogleの広告設定ページから、パーソナライズ広告を無効にすることができます。
      </P>
      <SectionHeading>4. エラートラッキングについて</SectionHeading>
      <P>
        アプリ内で予期しないエラーが発生した場合、不具合の修正のため、Sentry等のエラートラッキングサービスへエラー内容・発生箇所・ブラウザ情報が自動送信される場合があります。作成したプロジェクトの内容（コード進行等）が送信されることはありません。
      </P>
      <SectionHeading>5. フィードバック機能について</SectionHeading>
      <P>
        アプリ内の「フィードバック」機能からGitHub上で報告された内容は、公開リポジトリ上で誰でも閲覧できる状態になります。メールでの送信を選んだ場合、入力内容は開発者の連絡先アドレスへ直接届きます。
      </P>
      <SectionHeading>6. 第三者提供</SectionHeading>
      <P>法令に基づく場合を除き、本アプリが取得した情報を本人の同意なく第三者に提供することはありません（上記の各サービス提供事業者への自動送信を除きます）。</P>
      <SectionHeading>7. お問い合わせ</SectionHeading>
      <P>プライバシーに関するお問い合わせは、アプリ内のフィードバック機能、または {CONTACT_EMAIL} までご連絡ください。</P>
    </div>
  );
}

function DisclaimerContent() {
  return (
    <div className="space-y-2 text-xs text-slate-300">
      <P>最終更新日: {LAST_UPDATED}</P>
      <SectionHeading>内容の正確性について</SectionHeading>
      <P>
        本アプリが自動生成するコード進行・メロディ・音作りレシピ・用語解説等は、音楽理論的な正確性や特定の目的への適合性を保証するものではありません。実際の制作においては、ご自身の判断で内容をご確認・調整してください。
      </P>
      <SectionHeading>動作環境について</SectionHeading>
      <P>
        本アプリはブラウザ上で完結するツールであり、お使いの端末・ブラウザ・OSのバージョンによっては正常に動作しない場合があります。動作を保証する環境は限定されており、全ての環境での動作を保証するものではありません。
      </P>
      <SectionHeading>データの消失について</SectionHeading>
      <P>
        プロジェクトデータはブラウザのlocalStorageに保存されるため、ブラウザのデータ削除・端末の初期化・別ブラウザでのアクセス等により、データが失われる可能性があります。重要な作業内容は、アプリ内のJSONエクスポート機能で定期的にバックアップを取ることを推奨します。
      </P>
      <SectionHeading>損害の免責</SectionHeading>
      <P>
        開発者は、本アプリの利用（利用できなかった場合を含む）によってユーザーに生じたいかなる損害についても、法令上許容される範囲で一切の責任を負わないものとします。
      </P>
    </div>
  );
}
