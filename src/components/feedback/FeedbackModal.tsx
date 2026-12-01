import { useState } from 'react';
import { Check, Copy, Github, Mail, MessageSquareHeart, X } from 'lucide-react';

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

const GITHUB_REPO_URL = 'https://github.com/shig-dtm/shig-dtm.github.io';
const CONTACT_EMAIL = 'shig23083@gmail.com';

/**
 * アプリ内フィードバックフォーム。
 * 入力内容はこのアプリのサーバーには送信されない（サーバー自体が存在しないため）。
 * 送信方法は、GitHub Issueの新規作成画面（本文・タイトル入力済み）を開くか、
 * mailto: リンク（＋宛先・本文のコピー）でメールを送るかを選べるようにし、
 * GitHubアカウントが無い一般ユーザーでも連絡できるようにしている。
 */
export default function FeedbackModal({ open, onClose }: FeedbackModalProps) {
  const [category, setCategory] = useState<FeedbackCategory>('request');
  const [body, setBody] = useState('');
  const [copied, setCopied] = useState<'address' | 'body' | null>(null);

  if (!open) return null;

  // mailto: はPCで既定のメールアプリが未設定だと何も起きないため、コピーでの送信手段も用意する
  const copy = async (text: string, kind: 'address' | 'body') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      window.prompt('コピーしてお使いください', text);
    }
  };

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
          入力内容はこのアプリが独自に保存することはありません。下のボタンからメールでお送りください（開発者にだけ届きます）。
        </p>

        <div className="flex flex-col gap-2">
          <a
            href={mailtoUrl}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-cyan-accent py-2.5 text-sm font-bold text-surface-950 hover:brightness-95"
          >
            <Mail size={16} />
            メールアプリで送る
          </a>

          <div className="rounded-lg border border-surface-700 bg-surface-800 p-2.5">
            <p className="mb-1.5 text-[11px] text-slate-400">
              メールアプリが開かない場合は、内容と宛先をコピーして、お使いのメール（Gmailなど）から送ってください。
            </p>
            <div className="flex items-center gap-1.5">
              <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-200">{CONTACT_EMAIL}</span>
              <button
                type="button"
                onClick={() => copy(CONTACT_EMAIL, 'address')}
                className="flex shrink-0 items-center gap-1 rounded-md bg-surface-700 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-surface-600"
              >
                {copied === 'address' ? <Check size={12} /> : <Copy size={12} />}
                {copied === 'address' ? 'コピーしました' : '宛先をコピー'}
              </button>
              <button
                type="button"
                onClick={() => copy(`${title}\n\n${body}`, 'body')}
                disabled={!body.trim()}
                className="flex shrink-0 items-center gap-1 rounded-md bg-surface-700 px-2 py-1 text-[11px] font-semibold text-slate-200 hover:bg-surface-600 disabled:opacity-40"
              >
                {copied === 'body' ? <Check size={12} /> : <Copy size={12} />}
                {copied === 'body' ? 'コピーしました' : '内容をコピー'}
              </button>
            </div>
          </div>

          <a
            href={githubIssueUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1 py-1 text-[11px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
          >
            <Github size={12} />
            GitHubアカウントをお持ちの方はIssueでも受け付けています（内容は公開されます）
          </a>
        </div>
      </div>
    </div>
  );
}
