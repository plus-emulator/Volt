import { type Accessor, createSignal, onCleanup } from 'solid-js';

const CLOSE_DELAY_MILLISECONDS = 100;

export interface HoveredStack {
  readonly key: Accessor<string>;
  readonly enter: (key: string) => void;
  readonly leave: () => void;
}

export const createHoveredStack = (): HoveredStack => {
  const [key, setKey] = createSignal('');
  let closing: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(closing));
  return {
    key,
    enter: (enteredKey) => {
      clearTimeout(closing);
      setKey(enteredKey);
    },
    leave: () => {
      closing = setTimeout(() => setKey(''), CLOSE_DELAY_MILLISECONDS);
    },
  };
};
