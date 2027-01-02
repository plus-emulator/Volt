import type { ProgressDescriber, TextReplacer } from '@volt/interface';
import { readMessageTexts } from './message-texts.ts';

const SEARCH_TAG_PATTERN = /^[\p{L}\p{N} _-]{1,40}$/u;

const readName = (key: string): string => {
  const words = key.slice(key.lastIndexOf('.') + 1).replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const createProgressDescriber = (texts: string, { show }: TextReplacer): ProgressDescriber => {
  const textsByKey = readMessageTexts(texts);
  return (key) => {
    const fields = textsByKey.get(key)?.split('\t') ?? [];
    const readField = (index: number): string => fields[index] ?? '';
    const tag = readField(4);
    return {
      get title() {
        return show(readField(0)) || readName(key);
      },
      get text() {
        return show(readField(1));
      },
      get hint() {
        return show(readField(2));
      },
      get completion() {
        return show(readField(3));
      },
      searchTag: SEARCH_TAG_PATTERN.test(tag) ? tag : '',
    };
  };
};
