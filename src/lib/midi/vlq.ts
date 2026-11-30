// ============================================================================
// Variable Length Quantity (VLQ) エンコーダー
// Standard MIDI File (SMF) 仕様: 7bitずつ、最上位ビットが「後続バイトが続く」継続
// フラグ、ビッグエンディアン（上位バイトが先）順にエンコードする。
// ============================================================================

/**
 * 非負整数値をSMF仕様のVariable Length Quantity（可変長数値表現）にエンコードする。
 *
 * 各バイトは下位7bitがデータ、最上位bit(0x80)が「まだ続きがある」ことを示す
 * 継続フラグ。最後のバイトのみ最上位bitが0になる。バイト列はビッグエンディアン
 * （最上位の7bit群が先頭）の順で並ぶ。
 *
 * 例:
 *   0        -> [0x00]
 *   127      -> [0x7F]
 *   128      -> [0x81, 0x00]
 *   16383    -> [0xFF, 0x7F]
 *   16384    -> [0x81, 0x80, 0x00]
 *   2097151  -> [0xFF, 0xFF, 0x7F]
 */
export function encodeVariableLengthQuantity(value: number): number[] {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`encodeVariableLengthQuantity: value must be a non-negative finite number, got ${value}`);
  }

  const integerValue = Math.floor(value);

  // 7bitずつのグループに分解（下位から）
  const sevenBitGroups: number[] = [integerValue & 0x7f];
  let remaining = integerValue >>> 7;
  while (remaining > 0) {
    sevenBitGroups.push(remaining & 0x7f);
    remaining = remaining >>> 7;
  }

  // sevenBitGroups は下位→上位の順になっているので、出力は上位→下位（ビッグエンディアン）に反転。
  // 最後のバイト（元の最下位バイト）以外には継続フラグ(0x80)を立てる。
  const bytes: number[] = [];
  for (let i = sevenBitGroups.length - 1; i >= 0; i--) {
    const isLastByte = i === 0;
    const continuationFlag = isLastByte ? 0x00 : 0x80;
    bytes.push(sevenBitGroups[i] | continuationFlag);
  }

  return bytes;
}
