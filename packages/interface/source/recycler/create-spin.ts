import { type Accessor, createSignal, onCleanup } from 'solid-js';
import { measureSwings, planSpin, type SpinPlan } from './plan-swings.ts';

export interface Spin {
  readonly plan: Accessor<SpinPlan | undefined>;
  readonly start: (isWild: Promise<boolean>) => Promise<void>;
  readonly abort: () => void;
}

export const createSpin = (finish: () => void): Spin => {
  const [plan, setPlan] = createSignal<SpinPlan>();
  let timer: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(timer));
  return {
    plan,
    abort: () => {
      clearTimeout(timer);
      setPlan(undefined);
    },
    start: async (isWild) => {
      const planned = planSpin(await isWild);
      if (plan()) return;
      setPlan(planned);
      timer = setTimeout(() => {
        setPlan(undefined);
        finish();
      }, measureSwings(planned.swings));
    },
  };
};
