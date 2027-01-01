import type { MarketChange } from '@volt/world';
import { createSignal, onCleanup } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

const SILENCE = 'silence';
const REFUSAL = 'refusal';

export const createTakingBack = ({ commands, marketplace }: Pick<MarketplaceControls, 'commands' | 'marketplace'>) => {
  const answer = createConfirmation(SILENCE);
  const [pendingIds, setPendingIds] = createSignal<ReadonlySet<number>>(new Set());
  const [isForAll, setIsForAll] = createSignal(false);
  let hasRefusal = false;
  const [isAsking, setIsAsking] = createSignal(false);
  const isBusy = (): boolean => answer.stage() === 'waiting';

  const follow = (change: MarketChange): void => {
    if (change.kind === 'offersTakenBack') answer.settle(change.isAccepted ? '' : REFUSAL);
    if (change.kind !== 'offerCancelled' || !pendingIds().has(change.offerId)) return;
    if (!change.isAccepted) hasRefusal = true;
    const stillPending = setPendingIds((ids) => new Set([...ids].filter((id) => id !== change.offerId)));
    if (stillPending.size === 0) answer.settle(hasRefusal ? REFUSAL : '');
  };

  onCleanup(marketplace.subscribe(follow));
  return {
    isPending: (offerId: number): boolean => isBusy() && pendingIds().has(offerId),
    isBusy,
    isAsking,
    refusal: (): WindowTextKey | undefined => {
      if (answer.notice() === '') return undefined;
      return isForAll() ? 'shop.marketplace.recall.failed' : 'catalog.marketplace.cancel_failed';
    },
    ask: () => setIsAsking(true),
    stopAsking: () => setIsAsking(false),
    stopRefusal: answer.cancel,
    takeBackAll: (offerIds: readonly number[]): void => {
      answer.send(() => {
        setIsForAll(true);
        setPendingIds(new Set(offerIds));
        commands.cancelAll();
      });
    },
    takeBack: (offerIds: readonly number[]): void => {
      const knownIds = isBusy() ? pendingIds() : new Set<number>();
      const freshIds = offerIds.filter((id) => !knownIds.has(id));
      if (freshIds.length === 0) return;
      if (!isBusy()) hasRefusal = false;
      setPendingIds(new Set([...knownIds, ...freshIds]));
      setIsForAll(false);
      answer.send(() => undefined);
      for (const id of freshIds) commands.cancel(id);
    },
  };
};

export type TakingBack = ReturnType<typeof createTakingBack>;
