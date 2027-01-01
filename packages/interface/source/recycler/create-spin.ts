import { type Accessor, createSignal, onCleanup } from 'solid-js';
import { measureSwings, planSwings, type Swing } from './plan-swings.ts';

export interface Spin {
  readonly swings: Accessor<readonly Swing[] | undefined>;
  readonly start: () => void;
  readonly abort: () => void;
}

export const createSpin = (finish: () => void): Spin => {
  const [swings, setSwings] = createSignal<readonly Swing[]>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return {
    swings,
    abort: () => {
      clearTimeout(timer);
      setSwings(undefined);
    },
    start: () => {
      const planned = planSwings();
      setSwings(planned);
      timer = setTimeout(() => {
        setSwings(undefined);
        finish();
      }, measureSwings(planned));
    },
  };
};
