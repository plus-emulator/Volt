import { type Accessor, createSignal, onSettled } from 'solid-js';

export const createClock = (millisecondsPerTick: number): Accessor<number> => {
  const [tickedAt, setTickedAt] = createSignal(0);
  onSettled(() => {
    const timer = setInterval(() => setTickedAt(Date.now()), millisecondsPerTick);
    return () => clearInterval(timer);
  });
  return () => Math.max(tickedAt(), Date.now());
};
