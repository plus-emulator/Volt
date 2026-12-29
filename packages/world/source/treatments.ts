import type { Avatar } from './avatar.ts';
import type { PlantCondition } from './companions.ts';
import type { OwnedFurniture } from './inventory.ts';

export type HorseTreatment = 'coat' | 'hairstyle' | 'hairDye' | 'saddle';

export type PetSpecies = 'horse' | 'plant' | 'other';

const HORSE_TYPE = 15;
const PLANT_TYPE = 16;
const LAST_COMMON_RARITY = 5;
const LAST_SCARCE_RARITY = 8;

const HORSE_TREATMENTS: Readonly<Record<number, HorseTreatment>> = {
  13: 'coat',
  14: 'hairstyle',
  15: 'hairDye',
  16: 'saddle',
};

export const findPetSpecies = ({ figure }: Pick<Avatar, 'figure'>): PetSpecies => {
  const typeId = Number.parseInt(figure, 10);
  if (typeId === HORSE_TYPE) return 'horse';
  return typeId === PLANT_TYPE ? 'plant' : 'other';
};

export const findHorseTreatment = ({ category }: Pick<OwnedFurniture, 'category'>): HorseTreatment | undefined =>
  HORSE_TREATMENTS[category];

const findRebreedingClass = (rarity: number): string => {
  if (rarity <= LAST_COMMON_RARITY) return 'mnstr_rebreed';
  return rarity <= LAST_SCARCE_RARITY ? 'mnstr_rebreed_2' : 'mnstr_rebreed_3';
};

export const listPotionClasses = (plant: PlantCondition): readonly string[] => {
  if (plant.canRevive) return ['mnstr_revival', 'mnstr_revival_nt'];
  if (plant.secondsToGrow > 0) return ['mnstr_fert', 'mnstr_fert_nt'];
  return plant.canBreed ? [] : [findRebreedingClass(plant.rarity)];
};
