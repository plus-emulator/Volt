import type { Catalogue } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import type { Confirmation } from '../create-confirmation.ts';

export interface RaffleOutcome {
  readonly onBought?: (() => void) | undefined;
  readonly onRaffleLeft?: (() => void) | undefined;
}

export const followRaffle = (
  catalogue: Catalogue,
  confirmation: Confirmation,
  { onBought, onRaffleLeft }: RaffleOutcome,
) => {
  const [isInRaffle, setIsInRaffle] = createSignal(false, { ownedWrite: true });
  let hasOpenEntry = false;
  const followEntry = (isOpen: boolean): void => {
    hasOpenEntry = isOpen;
    setIsInRaffle(isOpen);
  };
  onCleanup(
    catalogue.subscribe((change) => {
      if (change.kind === 'raffleEntered' && confirmation.stage() === 'waiting') {
        confirmation.keepWaiting();
        followEntry(true);
      } else if (change.kind === 'raffleDrawn' && hasOpenEntry) {
        followEntry(false);
        confirmation.settle('');
        if (change.isWon) onBought?.();
      }
    }),
  );
  onCleanup(() => {
    if (hasOpenEntry) onRaffleLeft?.();
  });
  return {
    isInRaffle,
    leave: (): void => {
      if (!hasOpenEntry) return;
      followEntry(false);
      confirmation.settle('');
      onRaffleLeft?.();
    },
  };
};
