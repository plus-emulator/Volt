import type { PlantCondition } from './companions.ts';
import type { OwnedFurniture } from './inventory.ts';
import type { PlantTreatment } from './pet-news.ts';

export type HorseTreatment = 'coat' | 'hairstyle' | 'hairDye' | 'saddle';
export type Treatment = HorseTreatment | PlantTreatment;

const LAST_COMMON_RARITY = 5;
const LAST_SCARCE_RARITY = 8;

const HORSE_TREATMENTS: Readonly<Record<number, HorseTreatment>> = {
  13: 'coat',
  14: 'hairstyle',
  15: 'hairDye',
  16: 'saddle',
};

const TREATMENTS_BY_CLASS: readonly (readonly [classStart: string, treatment: Treatment])[] = [
  ['horse_dye', 'coat'],
  ['horse_hairstyle', 'hairstyle'],
  ['horse_hairdye', 'hairDye'],
  ['horse_saddle', 'saddle'],
  ['mnstr_revival', 'revived'],
  ['mnstr_rebreed', 'rebred'],
  ['mnstr_fert', 'fertilised'],
];

export const findTreatmentByClass = (className: string): Treatment | undefined =>
  TREATMENTS_BY_CLASS.find(([classStart]) => className.startsWith(classStart))?.[1];

export const findHorseTreatment = ({ category }: Pick<OwnedFurniture, 'category'>): HorseTreatment | undefined =>
  HORSE_TREATMENTS[category];

const findRebreedingClass = (rarity: number): string => {
  if (rarity <= LAST_COMMON_RARITY) return 'mnstr_rebreed';
  return rarity <= LAST_SCARCE_RARITY ? 'mnstr_rebreed_2' : 'mnstr_rebreed_3';
};

export const findPlantTreatment = (plant: PlantCondition): PlantTreatment | undefined => {
  if (plant.canRevive) return 'revived';
  if (plant.secondsToGrow > 0) return 'fertilised';
  return plant.canBreed ? undefined : 'rebred';
};

export const listPotionClasses = (plant: PlantCondition): readonly string[] => {
  const treatment = findPlantTreatment(plant);
  if (treatment === 'revived') return ['mnstr_revival', 'mnstr_revival_nt'];
  if (treatment === 'fertilised') return ['mnstr_fert', 'mnstr_fert_nt'];
  return treatment ? [findRebreedingClass(plant.rarity)] : [];
};
