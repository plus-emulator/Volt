import { useContext } from 'solid-js';
import { fillText } from './fill-text.ts';
import { LoadedTexts } from './window-text-provider.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';

export type TextReader = (key: WindowTextKey, values?: Readonly<Record<string, string | number>>) => string;

export const useWindowTexts = (): TextReader => {
  const texts = useContext(LoadedTexts);
  return (key, values = {}) => fillText(texts().get(key) ?? key, values);
};
