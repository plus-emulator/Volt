import { type Accessor, createContext, createMemo, type Element as SolidElement, useContext } from 'solid-js';
import { fillText } from './fill-text.ts';

type WindowTexts = ReadonlyMap<string, string>;

type TextReader = (key: string, values?: Readonly<Record<string, string | number>>) => string;

const NO_TEXTS: WindowTexts = new Map();

const LoadedTexts = createContext<Accessor<WindowTexts>>(() => NO_TEXTS);

interface WindowTextProviderProps {
  readonly load: () => Promise<WindowTexts>;
  readonly children: SolidElement;
}

export const WindowTextProvider = (props: WindowTextProviderProps) => {
  const texts = createMemo(() => props.load(), { lazy: true });
  return <LoadedTexts value={texts}>{props.children}</LoadedTexts>;
};

export const useWindowTexts = (): TextReader => {
  const texts = useContext(LoadedTexts);
  return (key, values = {}) => fillText(texts().get(key) ?? key, values);
};
