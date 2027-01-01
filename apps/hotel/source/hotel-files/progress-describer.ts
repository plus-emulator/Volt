import type { ProgressDescriber } from '@volt/interface';
import { readMessageTexts } from './message-texts.ts';

const SEARCH_TAG_PATTERN = /^[\p{L}\p{N} _-]{1,40}$/u;

const readName = (key: string): string => {
  const words = key.slice(key.lastIndexOf('.') + 1).replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const createProgressDescriber = (texts: string): ProgressDescriber => {
  const textsByKey = readMessageTexts(texts);
  return (key) => {
    const fields = textsByKey.get(key)?.split('\t') ?? [];
    const readField = (index: number): string => fields[index] ?? '';
    const tag = readField(4);
    return {
      title: readField(0) || readName(key),
      text: readField(1),
      hint: readField(2),
      completion: readField(3),
      searchTag: SEARCH_TAG_PATTERN.test(tag) ? tag : '',
    };
  };
};
