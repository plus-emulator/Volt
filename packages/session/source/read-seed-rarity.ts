import type { FurnitureState } from '@volt/protocol';

export const readSeedRarity = ({ properties }: FurnitureState): number | undefined => {
  const rarity = properties.get('rarity');
  return rarity === undefined ? undefined : Number(rarity);
};
