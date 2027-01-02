import { useContext } from 'solid-js';
import { LoadedTexts } from './window-text-provider.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';

export const useOriginalTexts = (): ((key: WindowTextKey) => string) => {
  const texts = useContext(LoadedTexts);
  return (key) => texts().getOriginal(key) ?? key;
};
