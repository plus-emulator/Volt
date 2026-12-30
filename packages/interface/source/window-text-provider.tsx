import { type Accessor, createContext, createMemo, type Element as SolidElement } from 'solid-js';

export type WindowTexts = ReadonlyMap<string, string>;

const NO_TEXTS: WindowTexts = new Map();

export const LoadedTexts = createContext<Accessor<WindowTexts>>(() => NO_TEXTS);

interface WindowTextProviderProps {
  readonly load: () => Promise<WindowTexts>;
  readonly children: SolidElement;
}

export const WindowTextProvider = (props: WindowTextProviderProps) => {
  const texts = createMemo(() => props.load(), { lazy: true });
  return <LoadedTexts value={texts}>{props.children}</LoadedTexts>;
};
