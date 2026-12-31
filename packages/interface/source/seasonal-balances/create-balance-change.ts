import { type Accessor, createEffect, createSignal } from 'solid-js';

const TICK_MILLISECONDS = 40;
const TICKS = 40;

interface BalanceChange {
  readonly difference: number;
  readonly place: number;
  readonly shownAmount: number;
}

export const createBalanceChange = (amount: Accessor<number>): Accessor<BalanceChange | undefined> => {
  const [start, setStart] = createSignal(0, { ownedWrite: true });
  const [tick, setTick] = createSignal(TICKS, { ownedWrite: true });
  createEffect(amount, (to, from = to) => {
    if (from === to) return undefined;
    setStart(from);
    setTick(0);
    const timer = setInterval(() => {
      if (setTick((passed) => passed + 1) === TICKS) clearInterval(timer);
    }, TICK_MILLISECONDS);
    return () => clearInterval(timer);
  });
  return () => {
    const progress = tick() / TICKS;
    if (progress >= 1) return undefined;
    const difference = amount() - start();
    return {
      difference,
      place: 4 * (progress - 0.5) ** 3 + 0.5,
      shownAmount: Math.trunc(start() + Math.max(0, 2 * progress - 1) * difference),
    };
  };
};
