import { useEffect, useMemo, useRef, useState } from 'react';
import { Piano, Radio, Send } from 'lucide-react';
import { WebMidiOutputManager, type MidiOutputPortInfo } from '@/lib/webmidi/webMidiOutput';
import { useProject } from '@/contexts/ProjectContext';
import { TICKS_PER_QUARTER_NOTE, type MidiNoteEvent } from '@/types';

const KEYBOARD_START_MIDI = 60; // C4
const KEYBOARD_KEY_COUNT = 13; // C4〜C5の1オクターブ＋1

/**
 * Web MIDI APIで実在のMIDI出力ポート（macOS標準のIACドライバ等）へ接続し、
 * 鍵盤試奏や現在のセクションのプレビュー再生をお使いのDAW上の音源へ
 * リアルタイムに送出するパネル（Phase D）。
 */
export default function WebMidiPanel() {
  const { chordEvents, accompanimentNotes, melodyNotes, bpm } = useProject();
  const managerRef = useRef<WebMidiOutputManager | null>(null);
  if (!managerRef.current) managerRef.current = new WebMidiOutputManager();

  const [supported, setSupported] = useState(true);
  const [connected, setConnected] = useState(false);
  const [ports, setPorts] = useState<MidiOutputPortInfo[]>([]);
  const [selectedPortId, setSelectedPortId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const sendTimeoutsRef = useRef<number[]>([]);

  useEffect(() => {
    setSupported(managerRef.current!.isSupported());
  }, []);

  useEffect(() => {
    return () => {
      sendTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
      managerRef.current?.sendAllNotesOff();
    };
  }, []);

  async function handleConnect() {
    setError(null);
    const ok = await managerRef.current!.requestAccess();
    if (!ok) {
      setError('MIDIアクセスが許可されませんでした。ブラウザの対応状況・権限設定を確認してください。');
      return;
    }
    const foundPorts = managerRef.current!.listOutputPorts();
    setPorts(foundPorts);
    setConnected(true);
    if (foundPorts.length > 0) {
      managerRef.current!.selectPort(foundPorts[0].id);
      setSelectedPortId(foundPorts[0].id);
    }
  }

  function handleSelectPort(portId: string) {
    managerRef.current!.selectPort(portId);
    setSelectedPortId(portId);
  }

  function handleKeyDown(pitch: number) {
    managerRef.current!.sendNoteOn(pitch, 100);
  }

  function handleKeyUp(pitch: number) {
    managerRef.current!.sendNoteOff(pitch);
  }

  const allNotes = useMemo<MidiNoteEvent[]>(
    () => [...accompanimentNotes, ...melodyNotes].sort((a, b) => a.startTick - b.startTick),
    [accompanimentNotes, melodyNotes],
  );

  function handleSendArrangement() {
    if (!selectedPortId || allNotes.length === 0) return;
    sendTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    sendTimeoutsRef.current = [];
    setIsSending(true);

    const msPerTick = (60000 / bpm) / TICKS_PER_QUARTER_NOTE;
    let maxEndMs = 0;
    for (const note of allNotes) {
      const startMs = note.startTick * msPerTick;
      const endMs = (note.startTick + note.durationTicks) * msPerTick;
      maxEndMs = Math.max(maxEndMs, endMs);
      sendTimeoutsRef.current.push(
        window.setTimeout(() => managerRef.current!.sendNoteOn(note.pitch, note.velocity), startMs),
      );
      sendTimeoutsRef.current.push(
        window.setTimeout(() => managerRef.current!.sendNoteOff(note.pitch), endMs),
      );
    }
    sendTimeoutsRef.current.push(window.setTimeout(() => setIsSending(false), maxEndMs + 50));
  }

  return (
    <section className="rounded-xl border border-surface-700 bg-surface-900 p-4">
      <h2 className="mb-1 flex items-center gap-1.5 text-sm font-bold text-slate-100">
        <Radio size={16} className="text-cyan-accent" />
        お使いのDAWで直接演奏モード（Web MIDI）
      </h2>
      <p className="mb-3 text-xs text-slate-500">
        macOS標準の「IACドライバ」をお使いのDAWのMIDI入力に設定しておくと、このアプリの鍵盤やプレビュー再生をDAW上の音源で
        そのまま鳴らせます。
      </p>

      {!supported && (
        <p className="rounded-lg bg-amber-accent/10 p-3 text-xs text-amber-accent">
          このブラウザはWeb MIDI APIに対応していません（Safariは非対応です。Google
          ChromeなどChromium系ブラウザでお試しください）。
        </p>
      )}

      {supported && !connected && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => void handleConnect()}
            className="rounded-lg bg-cyan-accent px-4 py-2 text-sm font-semibold text-surface-950"
          >
            MIDI出力に接続する
          </button>
          <details className="rounded-lg bg-surface-800 p-3 text-xs text-slate-400">
            <summary className="cursor-pointer font-semibold text-slate-300">
              IACドライバの設定手順（初回のみ）
            </summary>
            <ol className="mt-2 list-decimal space-y-1 pl-4">
              <li>Macの「Audio MIDI設定」アプリを開く（Spotlightで検索）</li>
              <li>メニューの「ウインドウ」→「MIDIスタジオを表示」を開く</li>
              <li>「IACドライバ」をダブルクリックし、「このデバイスは online です」にチェック</li>
              <li>「ポート」タブで最低1つのポート（例: Bus 1）があることを確認</li>
              <li>お使いのDAW側のMIDIポート設定で、入力に「IACドライバ Bus 1」を有効化</li>
            </ol>
          </details>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}

      {connected && (
        <div className="space-y-3">
          {ports.length === 0 ? (
            <p className="text-xs text-slate-500">
              出力ポートが見つかりませんでした。IACドライバを有効化してから、このページを再読み込みしてください。
            </p>
          ) : (
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-400">送信先ポート</label>
              <select
                value={selectedPortId ?? ''}
                onChange={(e) => handleSelectPort(e.target.value)}
                className="h-9 flex-1 rounded-lg border border-surface-700 bg-surface-800 px-2 text-sm text-slate-100"
              >
                {ports.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <p className="mb-1.5 flex items-center gap-1 text-xs font-semibold text-slate-400">
              <Piano size={13} />
              試奏鍵盤
            </p>
            <div className="flex overflow-x-auto rounded-lg border border-surface-700 bg-surface-950 p-2">
              {Array.from({ length: KEYBOARD_KEY_COUNT }).map((_, i) => {
                const pitch = KEYBOARD_START_MIDI + i;
                const isBlack = [1, 3, 6, 8, 10].includes(i % 12);
                return (
                  <button
                    key={pitch}
                    type="button"
                    onMouseDown={() => handleKeyDown(pitch)}
                    onMouseUp={() => handleKeyUp(pitch)}
                    onMouseLeave={() => handleKeyUp(pitch)}
                    onTouchStart={(e) => {
                      e.preventDefault();
                      handleKeyDown(pitch);
                    }}
                    onTouchEnd={() => handleKeyUp(pitch)}
                    disabled={!selectedPortId}
                    className={`h-12 w-7 shrink-0 rounded-b border text-[9px] disabled:opacity-40 ${
                      isBlack
                        ? 'border-slate-900 bg-slate-800 text-slate-400'
                        : 'border-surface-700 bg-slate-100 text-slate-600'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSendArrangement}
            disabled={!selectedPortId || allNotes.length === 0 || isSending}
            className="flex items-center gap-2 rounded-lg border border-surface-700 bg-surface-800 px-4 py-2 text-sm font-semibold text-slate-200 disabled:opacity-40"
          >
            <Send size={14} />
            {isSending ? '送信中…' : '現在のセクションをハードウェアへ送信'}
          </button>
          {chordEvents.length === 0 && (
            <p className="text-[11px] text-slate-500">
              「構成・土台」タブでコード進行を作成すると送信できるようになります。
            </p>
          )}
        </div>
      )}
    </section>
  );
}
