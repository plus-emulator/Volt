import type { OfferPlacement } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { NewThingId, NewThings, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import type { ChosenSpot } from './carry-offer.ts';
import type { ArtSources } from './room-art.ts';
import type { RoomStage } from './room-stage.ts';
import { readFurniture } from './warehouse-controls.ts';

interface PlacementSources {
  readonly names: ArtSources['names'];
  readonly newThings: NewThings;
  readonly room: Room;
  readonly session: HotelSession;
  readonly stage: Pick<RoomStage, 'builder'>;
}

interface WaitingSpot extends ChosenSpot {
  readonly knownIds: ReadonlySet<NewThingId>;
  readonly roomId: number;
}

export const createOfferPlacement = (sources: PlacementSources): OfferPlacement => {
  const { newThings, room } = sources;
  const [hasPlaced, setHasPlaced] = createSignal(false);
  let chosenSpot: WaitingSpot | undefined;
  const choose = (spot: ChosenSpot): void => {
    chosenSpot = { ...spot, knownIds: newThings.findIds('furniture'), roomId: room.visit.roomId };
    setHasPlaced(true);
  };
  return {
    room,
    hasPlaced,
    carry: async (offer, groupLook) => {
      const furniture = readFurniture(offer);
      if (!furniture) return;
      const { carryOffer } = await import('./carry-offer.ts');
      carryOffer({ ...sources, names: await sources.names, furniture, groupLook, choose });
    },
    finish: (isBought) => {
      if (!chosenSpot) return;
      const { knownIds, place, release, roomId } = chosenSpot;
      chosenSpot = undefined;
      setHasPlaced(false);
      release();
      const [boughtId] = newThings.findIds('furniture').difference(knownIds);
      if (isBought && roomId === room.visit.roomId && typeof boughtId === 'number') place(boughtId);
    },
  };
};
