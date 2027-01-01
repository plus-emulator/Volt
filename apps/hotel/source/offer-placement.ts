import type { OfferPlacement } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { NewThings, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import type { ArtSources } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';

interface PlacementSources {
  readonly names: ArtSources['names'];
  readonly newThings: NewThings;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
}

export const createOfferPlacement = (sources: PlacementSources): OfferPlacement => {
  const { room } = sources;
  const [placedOfferId, setPlacedOfferId] = createSignal<number>();
  let endCarry: OfferPlacement['finish'] | undefined;
  const finish = (isBought: boolean): void => {
    if (!endCarry) return;
    endCarry(isBought);
    endCarry = undefined;
    setPlacedOfferId(undefined);
  };
  room.subscribe(({ kind }) => {
    if (kind === 'cleared') finish(false);
  });
  return {
    room,
    placedOfferId,
    finish,
    carry: async (offer, groupLook) => {
      finish(false);
      const loading = new AbortController();
      endCarry = () => loading.abort();
      const { carryOffer } = await import('./carry-offer.ts');
      const names = await sources.names;
      if (loading.signal.aborted) return;
      endCarry = carryOffer({
        ...sources,
        names,
        offer,
        groupLook,
        onPlaced: () => setPlacedOfferId(offer.id),
      });
    },
  };
};
