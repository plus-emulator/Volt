import { createMemo, createSignal, type Signal } from 'solid-js';

export const createDraft = (readSaved: () => string): Signal<string> => {
  const saved = createMemo(readSaved);
  return createSignal(() => saved());
};
