import { type Accessor, createSignal, onCleanup } from 'solid-js';

interface Pause {
  readonly isPausing: Accessor<boolean>;
  readonly start: () => void;
}

export const createPause = (milliseconds: number): Pause => {
  const [isPausing, setIsPausing] = createSignal(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return {
    isPausing,
    start: () => {
      clearTimeout(timer);
      setIsPausing(true);
      timer = setTimeout(() => setIsPausing(false), milliseconds);
    },
  };
};
