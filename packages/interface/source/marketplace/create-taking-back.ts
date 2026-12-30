import { createSignal, onCleanup } from 'solid-js';
import type { MarketplaceControls } from '../marketplace-controls.ts';

export const createTakingBack = ({ commands, marketplace }: Pick<MarketplaceControls, 'commands' | 'marketplace'>) => {
  const pendingIds = new Set<number>();
  const [pendingCount, setPendingCount] = createSignal(0);
  const [isAsking, setIsAsking] = createSignal(false);
  const [isRefused, setIsRefused] = createSignal(false);

  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerCancelled' || !pendingIds.delete(change.offerId)) return;
      setPendingCount(pendingIds.size);
      if (!change.isAccepted) setIsRefused(true);
    }),
  );
  return {
    isPending: (offerId: number): boolean => pendingCount() > 0 && pendingIds.has(offerId),
    isBusy: (): boolean => pendingCount() > 0,
    isAsking,
    isRefused,
    ask: () => setIsAsking(true),
    stopAsking: () => setIsAsking(false),
    stopRefusal: () => setIsRefused(false),
    takeBack: (offerIds: readonly number[]): void => {
      const fresh = offerIds.filter((id) => !pendingIds.has(id));
      for (const id of fresh) {
        pendingIds.add(id);
        commands.cancel(id);
      }
      setPendingCount(pendingIds.size);
    },
  };
};

export type TakingBack = ReturnType<typeof createTakingBack>;
