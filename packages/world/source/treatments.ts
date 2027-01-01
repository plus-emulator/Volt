import type { Avatar } from './avatar.ts';
import type { PlantTreatment } from './pet-news.ts';
import { findPetSpecies } from './pet-species.ts';

export type HorseTreatment = 'coat' | 'hairstyle' | 'hairDye' | 'saddle';
export type Treatment = HorseTreatment | PlantTreatment;

const ADULT_PLANT_LEVEL = 7;

const TREATMENTS_BY_CLASS: readonly (readonly [classStart: string, treatment: Treatment])[] = [
  ['horse_dye', 'coat'],
  ['horse_hairstyle', 'hairstyle'],
  ['horse_hairdye', 'hairDye'],
  ['horse_saddle', 'saddle'],
  ['mnstr_revival', 'revived'],
  ['mnstr_rebreed', 'rebred'],
  ['mnstr_fert', 'fertilised'],
];

const REBREEDING_RARITIES: Readonly<Record<string, readonly [lowest: number, highest: number]>> = {
  mnstr_rebreed: [0, 5],
  mnstr_rebreed_2: [6, 8],
  mnstr_rebreed_3: [9, Number.POSITIVE_INFINITY],
};

export const findTreatment = (className: string): Treatment | undefined =>
  TREATMENTS_BY_CLASS.find(([classStart]) => className.startsWith(classStart))?.[1];

const isRarityFor = (className: string, rarity: number): boolean => {
  const [lowest, highest] = REBREEDING_RARITIES[className] ?? [0, Number.POSITIVE_INFINITY];
  return rarity >= lowest && rarity <= highest;
};

const isAdult = ({ petLevel }: Pick<Avatar, 'petLevel'>): boolean => petLevel >= ADULT_PLANT_LEVEL;
export const choosePlantPosture = (pet: Pick<Avatar, 'figure' | 'petLevel'>): string | undefined =>
  findPetSpecies(pet) === 'plant' && !isAdult(pet) ? `grw${pet.petLevel}` : undefined;

const isHorse = (pet: Avatar): boolean => findPetSpecies(pet) === 'horse';
const isLivingPlant = (pet: Avatar): boolean => findPetSpecies(pet) === 'plant' && !pet.canRevive;

const CONDITIONS: Readonly<Record<Treatment, (pet: Avatar, className: string) => boolean>> = {
  coat: isHorse,
  hairstyle: isHorse,
  hairDye: isHorse,
  saddle: isHorse,
  revived: (pet) => findPetSpecies(pet) === 'plant' && pet.canRevive,
  rebred: (pet, className) =>
    isLivingPlant(pet) && isAdult(pet) && !pet.canBreed && isRarityFor(className, pet.plantRarity),
  fertilised: (pet) => isLivingPlant(pet) && !isAdult(pet),
};

export const isHorseTreatment = (treatment: Treatment): treatment is HorseTreatment =>
  CONDITIONS[treatment] === isHorse;

export const canTreat = (className: string, pet: Avatar): boolean => {
  const treatment = findTreatment(className);
  return treatment !== undefined && CONDITIONS[treatment](pet, className);
};
