import type { FloorDraft } from './create-floor-draft.ts';
import { HEIGHT_STEPS } from './floor-colors.ts';

const HEIGHT_KEYS: Readonly<Record<string, number>> = { '+': 1, '-': -1 };

export const changeHeightOnKeys = (
  editorWindow: HTMLElement | null | undefined,
  { brush, changeBrush }: FloorDraft,
): (() => void) => {
  const takeKey = (event: KeyboardEvent): void => {
    const step = HEIGHT_KEYS[event.key];
    if (step === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    event.stopPropagation();
    changeBrush({ height: Math.min(HEIGHT_STEPS - 1, Math.max(0, brush().height + step)) });
  };
  editorWindow?.addEventListener('keydown', takeKey);
  return () => editorWindow?.removeEventListener('keydown', takeKey);
};
