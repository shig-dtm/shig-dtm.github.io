import { BookText, X } from 'lucide-react';

export interface HelpManualModalProps {
  open: boolean;
  onClose: () => void;
}

interface ManualSection {
  title: string;
  items: { heading: string; body: string }[];
}

const SECTIONS: ManualSection[] = [
  {
    title: '1. 構成・土台タブ — コード進行の土台を作る',
    items: [
      {
        heading: '雰囲気から生成',
        body:
          '「チル・Lo-Fi」などの雰囲気タグとBPM・拍子を選んで「生成する」を押すだけで、コード進行と伴奏が自動でできます。キー設定・冒険度（複雑さ）・響きスタイルなどを変えると、同じ雰囲気でも違う進行を試せます。小節の鍵アイコンを押すと、その小節だけ固定して再生成できます。',
      },
      {
        heading: '有名進行から生成',
        body: '「王道進行」「小室進行」など有名なコード進行を、好きなキーでそのまま生成できます。理論を知らなくても定番の響きをすぐ使えます。',
      },
      {
        heading: '1曲構成',
        body:
          'Intro→Aメロ→サビ→Outroのような曲全体の構成をプリセットから一括生成します。1曲を通してキーが統一され、最後のサビだけ自然に転調します。ヘッダー上部のセクション一覧から、各セクションを選んで個別に編集できます。',
      },
    ],
  },
  {
    title: '2. パート・フレーズタブ — メロディや伴奏を打ち込む',
    items: [
      {
        heading: 'ピアノロール',
        body:
          'マス目をクリックしてメロディを打ち込みます。コードに対して「コードトーン（馴染む音）」「テンション（おしゃれな音）」「アボイド（避けた方がいい音）」が色分け表示されるので、音楽理論が分からなくても音を選べます。',
      },
      {
        heading: 'ドラム・対旋律・ベース',
        body: 'ボタン一つで、ドラムパターン・メロディに寄り添う対旋律・動くベースラインを自動生成できます。気に入らなければ何度でも生成し直せます。',
      },
    ],
  },
  {
    title: '3. バランス診断タブ — 曲の仕上がりをチェックする',
    items: [
      {
        heading: '音域かぶりチェッカー',
        body: 'コード伴奏とベースの音域が低音でぶつかっていないかを自動で検出します。問題があれば、ボタン一つで伴奏を1オクターブ上げられます。',
      },
      {
        heading: '楽器・声域シミュレーター',
        body:
          '打ち込んだメロディが、男声／女声／フルート／トランペット／アルトサックスなど実際の楽器・声の音域に対して無理なく演奏できるかを診断します。',
      },
    ],
  },
  {
    title: '4. DAW連携・用語辞典タブ — 書き出しと学習',
    items: [
      {
        heading: 'MIDIファイルの書き出し',
        body: 'ボタン一つで標準MIDIファイル（.mid）を書き出せます。お使いのDAW（Cubase／Logic Pro／Studio One／Ableton Live／FL Studioなど）のプロジェクト画面にドラッグ＆ドロップすれば読み込めます。',
      },
      {
        heading: '音作りレシピ',
        body: '雰囲気タグに合わせた音作りのヒントをまとめています。内容はCubase／Mac向けの具体例ですが、エフェクトの種類や考え方は他のDAWでも応用できます。',
      },
      {
        heading: 'Web MIDI連携',
        body: 'Macの「IACドライバ」を使うと、このアプリの鍵盤やプレビュー再生をお使いのDAW上の音源からそのまま鳴らせます。手順は画面内の案内に沿って設定してください。',
      },
      {
        heading: '用語辞典',
        body: 'ヘッダーの「用語辞典」ボタンや、文章中の点線付きの用語をクリックすると、「一言でいうと」「やさしく言うと」「DAWでの操作・効果」の3つの視点で解説が開きます。',
      },
    ],
  },
  {
    title: '5. どこからでも使える共通機能',
    items: [
      {
        heading: 'プロジェクト管理・自動保存',
        body: '編集内容は自動でブラウザに保存されます。ヘッダー左上のプロジェクト名ボタンから、名前変更・新規作成・切替・削除ができます。',
      },
      {
        heading: 'バックアップ（JSONエクスポート／インポート）',
        body: '作業内容をJSONファイルとして書き出し・読み込みできます。別のパソコンに移したい時や、間違えて大きく変えてしまった時の保険として使えます。',
      },
      {
        heading: 'Undo／Redo・テーマ切替',
        body: 'Cmd/Ctrl+Zで元に戻す、Cmd/Ctrl+Shift+Zでやり直せます。画面右上のボタンでライト／ダークモードも切り替えられます。',
      },
    ],
  },
];

/**
 * 「？使い方」バナーの「もっと詳しく読む」から開く、文章ベースの詳細マニュアル。
 * 3ステップの簡易ガイドだけでは分かりにくい人向けに、各タブ・各機能の使い方を
 * 見出し＋文章で説明する。
 */
export default function HelpManualModal({ open, onClose }: HelpManualModalProps) {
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
            <BookText size={16} className="text-cyan-accent" />
            使い方マニュアル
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

        <div className="space-y-4">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h3 className="mb-2 text-sm font-bold text-cyan-accent">{section.title}</h3>
              <div className="space-y-2">
                {section.items.map((item) => (
                  <div key={item.heading} className="rounded-lg border border-surface-700 bg-surface-800 p-3">
                    <p className="mb-1 text-xs font-bold text-amber-accent">{item.heading}</p>
                    <p className="text-xs leading-relaxed text-slate-300">{item.body}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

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
