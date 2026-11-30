/** フォーム要素にフォーカス中かどうか（スペースキー再生・Undo/Redoショートカット等で誤発火を防ぐため）。 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}
