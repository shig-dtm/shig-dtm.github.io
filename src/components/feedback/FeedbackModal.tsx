import { useState } from 'react';
import { Github, Mail, MessageSquareHeart, X } from 'lucide-react';

export interface FeedbackModalProps {
  open: boolean;
  onClose: () => void;
}

type FeedbackCategory = 'bug' | 'request' | 'other';

const CATEGORY_LABEL: Record<FeedbackCategory, string> = {
  bug: '不具合の報告',
  request: '機能の要望',
  other: 'その他のご意見',
};

const GITHUB_REPO_URL = 'https://github.com/shig-dtm/DTM_supportApp_public';
const CONTACT_EMAIL = 'dtm.sakkyoku.lab@gmail.com';

/**
 * アプリ内フィードバックフォーム。
 * 入力内容はこのアプリのサーバーには送信されない（サーバー自体が存在しないため）。
 * 送信方法は、GitHub Issueの新規作成画面（本文・タイトル入力済み）を開くか、
 * mailto: リンクでメールクライアントを開くかの2通りから選べるようにし、
 * GitHubアカウントが無い一般ユーザーでも連絡できるようにしている。
 */
export default function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('request');
  const [body, setBody] = useState('');

  if (!open) return null;

  const title = `[${CATEGORY_LABEL[category]}] `;
  const encodedTitle = encodeURIComponent(title);
  const encodedBody = encodeURIComponent(body || '（ここに内容をご記入ください）');

  const githubIssueUrl = `${GITHUB_REPO_URL}/issues/new?title=${encodedTitle}&body=${encodedBody}&labels=${
    category === 'bug' ? 'bug' : category === 'request' ? 'enhancement' : ''
  }`;
  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodedTitle}&body=${encodedBody}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-surface-900 p-4 pb-safe-bottom shadow-xl sm:rounded-2xl sm:p-5"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
            <MessageSquareHeart size={16} className="text-cyan-accent" />
            フィードバック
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

        <p className="mb-3 text-xs text-slate-400">
          不具合・ほしい機能・使っていて感じたことなど、どんな内容でも開発の参考にさせていただきます。
        </p>

        <div className="mb-3">
          <label className="mb-1.5 block text-xs font-semibold text-slate-400">種類</label>
          <div className="flex gap-1.5">
            {(Object.keys(CATEGORY_LABEL) as FeedbackCategory[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                  category === key ? 'bg-cyan-accent text-surface-950' : 'bg-surface-800 text-slate-300 hover:bg-surface-700'
                }`}
              >
                {CATEGORY_LABEL[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="mb-1.5 block text-xs font-semibold text-slate-400">内容</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            placeholder="例: 〇〇タブで△△をした時に、□□という表示になってしまいます。"
            className="w-full rounded-lg border border-surface-700 bg-surface-800 px-3 py-2 text-sm text-slate-100 focus:border-cyan-accent focus:outline-none"
          />
        </div>

        <p className="mb-2 text-[11px] text-slate-500">
          入力内容はこのアプリが独自に保存することはありません。下のボタンから、GitHub（公開されます）かメール（開発者に直接届きます）のどちらかでお送りください。
        </p>

        <div className="flex flex-col gap-2">
          <a
            href={githubIssueUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-100 py-2.5 text-sm font-bold text-surface-950 hover:brightness-95"
          >
            <Github size={16} />
            GitHubで報告する
          </a>
          <a
            href={mailtoUrl}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-surface-700 bg-surface-800 py-2.5 text-sm font-semibold text-slate-200 hover:bg-surface-700"
          >
            <Mail size={16} />
            メールで送る
          </a>
        </div>
      </div>
    </div>
  );
}
