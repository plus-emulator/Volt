import type { OwnedCompanion } from '@volt/world';
import type { PetNames } from '../companion-controls.ts';

export interface CompanionQuery {
  readonly text: string;
  readonly typeId: number;
  readonly rarity: number;
  readonly location: 'any' | 'inventory' | 'room';
}

export const EVERY_TYPE = -1;
export const EVERY_RARITY = -1;
export const PLANT_TYPE = 16;

export const readPetType = (figure: string): number => Number.parseInt(figure, 10);

export const findCompanions = (
  companions: readonly OwnedCompanion[],
  { location, rarity, text, typeId }: CompanionQuery,
  petNames: PetNames | undefined,
): readonly OwnedCompanion[] => {
  if (location === 'room') return [];
  const wantedText = text.trim().toLowerCase();
  const wantedRarity = typeId === PLANT_TYPE ? rarity : EVERY_RARITY;
  return companions.filter(
    ({ figure, name, plantRarity }) =>
      (typeId === EVERY_TYPE || readPetType(figure) === typeId) &&
      (wantedRarity === EVERY_RARITY || plantRarity === wantedRarity) &&
      `${name}\n${petNames?.searchType(readPetType(figure)) ?? ''}`.toLowerCase().includes(wantedText),
  );
};
