import { useContext } from 'solid-js';
import { fillText } from './fill-text.ts';
import { LoadedTexts } from './window-text-provider.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';

interface HotelText {
  readonly key: WindowTextKey;
  readonly values?: Readonly<Record<string, Wording | number>>;
}

export type Wording = string | HotelText;

export type TextReader = (key: WindowTextKey, values?: Readonly<Record<string, string | number>>) => string;

export const useWindowTexts = (): TextReader => {
  const texts = useContext(LoadedTexts);
  return (key, values = {}) => fillText(texts().get(key) ?? key, values);
};

export const useWording = (): ((wording: Wording) => string) => {
  const readText = useWindowTexts();
  const write = (wording: Wording): string => {
    if (typeof wording === 'string') return wording;
    const values = Object.entries(wording.values ?? {}).map(
      ([name, value]) => [name, typeof value === 'number' ? value : write(value)] as const,
    );
    return readText(wording.key, Object.fromEntries(values));
  };
  return write;
};
