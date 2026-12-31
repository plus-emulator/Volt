import type { BredSeed as BredSeedPacket } from '@volt/protocol';
import type { BredSeed, Breeding } from '@volt/world';
import { BREEDING_STATES } from './breeding-states.ts';
import { createPanelApplier } from './packet-appliers.ts';

const MISSING_SEED = -1;

const readSeed = ({ furnitureId, hasMutation, ownerId, ownerName, rarity, typeId }: BredSeedPacket): BredSeed => ({
  furnitureId,
  typeId,
  ownerId,
  ownerName,
  rarity,
  hasMutation,
});

export const applyBreedingPacket = createPanelApplier<Breeding>({
  breedingAnswered: (breeding, { state, ...pair }) => {
    if (state === BREEDING_STATES.cancelled) breeding.receiveCancellation(pair);
    if (state === BREEDING_STATES.accepted) breeding.closeRequest(pair);
    if (state === BREEDING_STATES.requested) breeding.receiveRequest(pair);
  },
  petsBred: (breeding, { secondSeed, seed }) => {
    const bredSeeds = [seed, secondSeed].filter(({ furnitureId }) => furnitureId !== MISSING_SEED).map(readSeed);
    if (bredSeeds.length > 0) breeding.show({ bredSeeds });
  },
});
