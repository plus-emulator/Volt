import { useContext } from 'solid-js';
import { fillText } from './fill-text.ts';
import { LoadedTexts } from './window-text-provider.tsx';

export type TextReader = (key: string, values?: Readonly<Record<string, string | number>>) => string;

export const useWindowTexts = (): TextReader => {
  const texts = useContext(LoadedTexts);
  return (key, values = {}) => fillText(texts().get(key) ?? key, values);
};
