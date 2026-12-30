import { createSignal, onCleanup } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';

const SILENCE = 'silence';
const REFUSAL = 'refusal';

export const createTakingBack = ({ commands, marketplace }: Pick<MarketplaceControls, 'commands' | 'marketplace'>) => {
  const answer = createConfirmation(SILENCE);
  const pendingIds = new Set<number>();
  let hasRefusal = false;
  const [isAsking, setIsAsking] = createSignal(false);
  const isBusy = (): boolean => answer.stage() === 'waiting';

  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerCancelled' || !pendingIds.delete(change.offerId)) return;
      if (!change.isAccepted) hasRefusal = true;
      if (pendingIds.size === 0) answer.settle(hasRefusal ? REFUSAL : '');
    }),
  );
  return {
    isPending: (offerId: number): boolean => isBusy() && pendingIds.has(offerId),
    isBusy,
    isAsking,
    isRefused: (): boolean => answer.notice() !== '',
    ask: () => setIsAsking(true),
    stopAsking: () => setIsAsking(false),
    stopRefusal: answer.cancel,
    takeBack: (offerIds: readonly number[]): void => {
      if (!isBusy()) {
        pendingIds.clear();
        hasRefusal = false;
      }
      const fresh = offerIds.filter((id) => !pendingIds.has(id));
      if (fresh.length === 0) return;
      const send = (): void => {
        for (const id of fresh) {
          pendingIds.add(id);
          commands.cancel(id);
        }
      };
      if (isBusy()) send();
      else answer.send(send);
    },
  };
};

export type TakingBack = ReturnType<typeof createTakingBack>;
