// ============================================================================
// webMidiOutput.ts
// Web MIDI API を使って、macOS標準の IACドライバ等の出力ポートへ
// リアルタイムにNote On/Offを送出するモジュール（Phase D）。
//
// 非対応ブラウザ・未許可の場合はエラーを投げずに isSupported()/requestAccess() の
// 戻り値でそれを伝える設計にし、呼び出し側（UI）でガイド表示に落とし込めるようにする。
// ============================================================================

export interface MidiOutputPortInfo {
  id: string;
  name: string;
}

const STATUS_NOTE_ON = 0x90;
const STATUS_NOTE_OFF = 0x80;
const DEFAULT_CHANNEL = 0;

export class WebMidiOutputManager {
  private access: MIDIAccess | null = null;
  private selectedPort: MIDIOutput | null = null;

  /** このブラウザがWeb MIDI APIに対応しているか。 */
  isSupported(): boolean {
    return typeof navigator !== 'undefined' && typeof navigator.requestMIDIAccess === 'function';
  }

  /**
   * MIDIアクセス許可をリクエストする。
   * 非対応ブラウザ・ユーザーが拒否した場合はfalseを返す（例外は投げない）。
   */
  async requestAccess(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      this.access = await navigator.requestMIDIAccess({ sysex: false });
      return true;
    } catch {
      this.access = null;
      return false;
    }
  }

  /** 現在検出されている出力ポートの一覧を返す（`requestAccess`成功後に呼ぶこと）。 */
  listOutputPorts(): MidiOutputPortInfo[] {
    if (!this.access) return [];
    const ports: MidiOutputPortInfo[] = [];
    this.access.outputs.forEach((output) => {
      ports.push({ id: output.id, name: output.name ?? output.id });
    });
    return ports;
  }

  /** 送出先のMIDI出力ポートをIDで選択する。見つからない場合は選択解除扱い。 */
  selectPort(portId: string | null): void {
    if (!this.access || !portId) {
      this.selectedPort = null;
      return;
    }
    this.selectedPort = this.access.outputs.get(portId) ?? null;
  }

  /** 現在選択中のポートID（未選択ならnull）。 */
  get selectedPortId(): string | null {
    return this.selectedPort?.id ?? null;
  }

  sendNoteOn(pitch: number, velocity: number, channel: number = DEFAULT_CHANNEL): void {
    if (!this.selectedPort) return;
    const clampedVelocity = Math.max(1, Math.min(127, Math.round(velocity)));
    this.selectedPort.send([STATUS_NOTE_ON | (channel & 0x0f), pitch & 0x7f, clampedVelocity]);
  }

  sendNoteOff(pitch: number, channel: number = DEFAULT_CHANNEL): void {
    if (!this.selectedPort) return;
    this.selectedPort.send([STATUS_NOTE_OFF | (channel & 0x0f), pitch & 0x7f, 0]);
  }

  /** 全チャンネルの全ノートをオフにする（連携解除時の安全策）。 */
  sendAllNotesOff(): void {
    if (!this.selectedPort) return;
    for (let channel = 0; channel < 16; channel++) {
      // CC 123 = All Notes Off
      this.selectedPort.send([0xb0 | channel, 123, 0]);
    }
  }
}
