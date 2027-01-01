import type { OfferPlacement } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { NewThingId, NewThings, Room } from '@volt/world';
import { createSignal } from 'solid-js';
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

interface ChosenSpot {
  readonly knownIds: ReadonlySet<NewThingId>;
  readonly roomId: number;
  readonly place: (boughtId: number) => void;
  readonly release: () => void;
}

export const createOfferPlacement = ({ names, newThings, room, session, stage }: PlacementSources): OfferPlacement => {
  const { floorCarrier, wallCarrier } = stage.builder.carriers;
  const [hasPlaced, setHasPlaced] = createSignal(false);
  let chosenSpot: ChosenSpot | undefined;
  const choose = (spot: Pick<ChosenSpot, 'place' | 'release'>): void => {
    chosenSpot = { ...spot, knownIds: newThings.findIds('furniture'), roomId: room.visit.roomId };
    setHasPlaced(true);
  };
  return {
    room,
    hasPlaced,
    carry: async (offer, groupLook) => {
      const furniture = readFurniture(offer);
      if (!furniture) return;
      const { findDecoration } = await import('./staged-placements.ts');
      if (furniture.kind === 'wall' && findDecoration(await names, furniture.typeId)) return;
      stage.builder.carryNew({
        furniture,
        groupLook,
        isPlacedOnce: true,
        placer: {
          placeOnFloor: (_chosen, placed) => {
            floorCarrier.leave(placed);
            choose({
              place: (id) => session.furniture.placeOnFloor({ ...placed, id }),
              release: () => floorCarrier.release(),
            });
          },
          hang: (_chosen, placed) => {
            wallCarrier.leave(placed);
            choose({ place: (id) => session.furniture.hang({ ...placed, id }), release: () => wallCarrier.release() });
          },
        },
      });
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
