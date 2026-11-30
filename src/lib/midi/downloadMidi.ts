// ============================================================================
// 生成済みSMFバイト列をブラウザから.midファイルとしてダウンロードさせるユーティリティ
// ============================================================================

/**
 * ダウンロードファイル名を生成する。例: "music_idea_lofi_chill_80bpm.mid"
 */
export function buildMidiFileName(moodTagId: string, bpm: number): string {
  return `music_idea_${moodTagId}_${bpm}bpm.mid`;
}

/**
 * 生成したMIDIバイト列をBlobとして、<a>要素のクリックをトリガーすることで
 * ブラウザの標準的なファイルダウンロード動作（既定ではダウンロードフォルダに保存）を発生させる。
 */
export function downloadMidiFile(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes], { type: 'audio/midi' });
  const objectUrl = URL.createObjectURL(blob);

  const anchorElement = document.createElement('a');
  anchorElement.href = objectUrl;
  anchorElement.download = filename;
  anchorElement.style.display = 'none';

  document.body.appendChild(anchorElement);
  anchorElement.click();
  document.body.removeChild(anchorElement);

  // objectURLはすぐには破棄せず、ダウンロード処理がブラウザ側で始まるのを待ってから解放する。
  setTimeout(() => {
    URL.revokeObjectURL(objectUrl);
  }, 0);
}
