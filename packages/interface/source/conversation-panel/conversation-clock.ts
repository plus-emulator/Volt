import { type Accessor, createContext, createSignal, onSettled } from 'solid-js';

const MILLISECONDS_PER_TICK = 10_000;

export const ConversationClock = createContext<Accessor<number>>(Date.now);

export const createConversationClock = (): Accessor<number> => {
  const [tickedAt, setTickedAt] = createSignal(0);
  onSettled(() => {
    const timer = setInterval(() => setTickedAt(Date.now()), MILLISECONDS_PER_TICK);
    return () => clearInterval(timer);
  });
  return () => Math.max(tickedAt(), Date.now());
};
