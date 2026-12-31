import { type Accessor, createSignal, onCleanup } from 'solid-js';

const PREPARATION_MILLISECONDS = 3500;

export interface Preparation {
  readonly isPreparing: Accessor<boolean>;
  readonly start: (craft: () => void) => void;
  readonly cancel: () => void;
}

export const createPreparation = (): Preparation => {
  const [isPreparing, setIsPreparing] = createSignal(false, { ownedWrite: true });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cancel = (): void => {
    clearTimeout(timer);
    setIsPreparing(false);
  };
  onCleanup(() => clearTimeout(timer));
  return {
    isPreparing,
    cancel,
    start: (craft) => {
      clearTimeout(timer);
      setIsPreparing(true);
      timer = setTimeout(() => {
        setIsPreparing(false);
        craft();
      }, PREPARATION_MILLISECONDS);
    },
  };
};
