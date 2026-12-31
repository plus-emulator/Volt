import { type Accessor, createSignal, onSettled } from 'solid-js';

const MILLISECONDS_PER_MINUTE = 60_000;

export const followMinutes = (): Accessor<number> => {
  const [tickedAt, setTickedAt] = createSignal(0);
  onSettled(() => {
    const timer = setInterval(() => setTickedAt(Date.now()), MILLISECONDS_PER_MINUTE);
    return () => clearInterval(timer);
  });
  return () => Math.max(tickedAt(), Date.now());
};
