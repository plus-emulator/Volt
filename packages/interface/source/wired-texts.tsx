import { createMemo, type Element as SolidElement, Show, useContext } from 'solid-js';
import { LoadedTexts, type WindowTexts } from './window-text-provider.tsx';
import type { WindowTextKey } from './window-text-keys/window-text-keys.ts';
import type { WiredTextKey } from './window-text-keys/wired-text-keys.ts';
import { type ReadText, useTexts } from './window-texts.tsx';

export type WiredTextReader = ReadText<WindowTextKey | WiredTextKey>;

interface WiredTextProviderProps {
  readonly load: () => Promise<WindowTexts>;
  readonly children: SolidElement;
}

export const useWiredTexts = (): WiredTextReader => useTexts();

export const WiredTextProvider = (props: WiredTextProviderProps) => {
  const windowTexts = useContext(LoadedTexts);
  const wiredTexts = createMemo(() => props.load(), { lazy: true });
  const texts = createMemo(
    (): WindowTexts => {
      const [inWindows, inWired] = [windowTexts(), wiredTexts()];
      return {
        get: (key) => inWired.get(key) ?? inWindows.get(key),
        getOriginal: (key) => inWired.getOriginal(key) ?? inWindows.getOriginal(key),
      };
    },
    { lazy: true },
  );
  return (
    <Show when={texts()}>
      <LoadedTexts value={texts}>{props.children}</LoadedTexts>
    </Show>
  );
};
