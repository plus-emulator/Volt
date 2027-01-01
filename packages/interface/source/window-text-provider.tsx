import { type Accessor, createContext, createMemo, createSignal, type Element as SolidElement } from 'solid-js';

export type WindowTexts = ReadonlyMap<string, string>;

const NO_TEXTS: WindowTexts = new Map();

export const LoadedTexts = createContext<Accessor<WindowTexts>>(() => NO_TEXTS);

export const AskForTexts = createContext<() => void>(() => undefined);

interface WindowTextProviderProps {
  readonly load: () => Promise<WindowTexts>;
  readonly children: SolidElement;
}

export const WindowTextProvider = (props: WindowTextProviderProps) => {
  const [loading, setLoading] = createSignal<Promise<WindowTexts> | undefined>();
  const texts = createMemo(() => loading() ?? props.load(), { lazy: true });
  return (
    <AskForTexts value={() => void setLoading(props.load())}>
      <LoadedTexts value={texts}>{props.children}</LoadedTexts>
    </AskForTexts>
  );
};
