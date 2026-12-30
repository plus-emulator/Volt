import type { ProgressDescriber } from '@volt/interface';
import { readMessageTexts } from './message-texts.ts';

const readName = (key: string): string => {
  const words = key.slice(key.lastIndexOf('.') + 1).replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const createProgressDescriber = (texts: string): ProgressDescriber => {
  const textsByKey = readMessageTexts(texts);
  return (key) => {
    const [title = '', text = '', hint = '', completion = ''] = textsByKey.get(key)?.split('\t') ?? [];
    return { title: title || readName(key), text, hint, completion };
  };
};
