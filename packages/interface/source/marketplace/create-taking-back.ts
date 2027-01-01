import { createSignal, onCleanup } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';

const SILENCE = 'silence';
const REFUSAL = 'refusal';

export const createTakingBack = ({ commands, marketplace }: Pick<MarketplaceControls, 'commands' | 'marketplace'>) => {
  const answer = createConfirmation(SILENCE);
  const [pendingIds, setPendingIds] = createSignal<ReadonlySet<number>>(new Set());
  let hasRefusal = false;
  const [isAsking, setIsAsking] = createSignal(false);
  const isBusy = (): boolean => answer.stage() === 'waiting';

  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerCancelled' || !pendingIds().has(change.offerId)) return;
      if (!change.isAccepted) hasRefusal = true;
      const stillPending = setPendingIds((ids) => new Set([...ids].filter((id) => id !== change.offerId)));
      if (stillPending.size === 0) answer.settle(hasRefusal ? REFUSAL : '');
    }),
  );
  return {
    isPending: (offerId: number): boolean => isBusy() && pendingIds().has(offerId),
    isBusy,
    isAsking,
    isRefused: (): boolean => answer.notice() !== '',
    ask: () => setIsAsking(true),
    stopAsking: () => setIsAsking(false),
    stopRefusal: answer.cancel,
    takeBack: (offerIds: readonly number[]): void => {
      const knownIds = isBusy() ? pendingIds() : new Set<number>();
      const freshIds = offerIds.filter((id) => !knownIds.has(id));
      if (freshIds.length === 0) return;
      const send = (): void => {
        setPendingIds(new Set([...knownIds, ...freshIds]));
        for (const id of freshIds) commands.cancel(id);
      };
      if (isBusy()) {
        send();
        return;
      }
      hasRefusal = false;
      answer.send(send);
    },
  };
};

export type TakingBack = ReturnType<typeof createTakingBack>;
