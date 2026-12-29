import type { SpeechCard } from '@volt/world';
import { type Accessor, createSignal, onSettled } from 'solid-js';

interface SpeechTime {
  readonly typedLength: Accessor<number>;
  readonly canContinue: Accessor<boolean>;
}

const LETTER_MILLISECONDS = 30;
const APPEAR_MILLISECONDS = 160;

export const followSpeechTime = (card: SpeechCard, length: number, onTimeout: () => void): SpeechTime => {
  const [typedLength, setTypedLength] = createSignal(card.isTyped ? 0 : length);
  const [canContinue, setCanContinue] = createSignal(false);

  onSettled(() => {
    const { canContinueAfter, closesAfter, isTyped } = card;
    const startedAt = performance.now();
    const typeOn = (): void => {
      const typed = Math.floor((performance.now() - startedAt) / LETTER_MILLISECONDS);
      setTypedLength(Math.min(typed, length));
      if (typed >= length) clearInterval(typing);
    };
    const typing = isTyped ? setInterval(typeOn, LETTER_MILLISECONDS) : undefined;
    const isFullAfter = APPEAR_MILLISECONDS + (isTyped ? length * LETTER_MILLISECONDS : 0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (canContinueAfter !== undefined) {
      timers.push(setTimeout(() => setCanContinue(true), isFullAfter + canContinueAfter));
    }
    if (closesAfter !== undefined) timers.push(setTimeout(onTimeout, isFullAfter + closesAfter));
    return () => {
      clearInterval(typing);
      for (const timer of timers) clearTimeout(timer);
    };
  });

  return { typedLength, canContinue };
};
