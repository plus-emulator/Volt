import { createContext, createSignal, useContext } from 'solid-js';

export interface TextReplacer {
  readonly show: (text: string) => string;
  readonly search: (text: string) => string;
}

export interface TextReplacing extends TextReplacer {
  readonly replaceWith: (replacer: TextReplacer) => void;
}

export const KEEP_ORIGINALS: TextReplacer = { show: (text) => text, search: (text) => text.toLowerCase() };

export const TextReplacements = createContext<TextReplacer>(KEEP_ORIGINALS);

export const useReplacedText = (): TextReplacer['show'] => useContext(TextReplacements).show;

export const createTextReplacing = (): TextReplacing => {
  const [replacer, setReplacer] = createSignal(KEEP_ORIGINALS, { ownedWrite: true });
  return {
    show: (text) => replacer().show(text),
    search: (text) => replacer().search(text),
    replaceWith: (newReplacer) => void setReplacer(newReplacer),
  };
};
