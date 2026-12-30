import { createSignal } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { CHECKING_MILLISECONDS } from '../trade-table/trade-commands.tsx';
import type { WiredChestControls } from '../wired-chest-controls.ts';

export const createWiredAnswers = (trading: WiredChestControls['trading']) => {
  const [readyAt, setReadyAt] = createSignal<number>();
  const [hasConfirmed, setHasConfirmed] = createSignal(false);
  return {
    checkingLeft: createCountdown(readyAt),
    hasConfirmed,
    isChecking: () => readyAt() !== undefined,
    answers: {
      accept: (): void => {
        setReadyAt(performance.now() + CHECKING_MILLISECONDS);
        trading.accept();
      },
      confirm: (): void => {
        setHasConfirmed(true);
        trading.confirm();
      },
      cancel: trading.cancel,
    },
  };
};
