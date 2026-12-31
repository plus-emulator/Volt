import type { Avatar } from './avatar.ts';

export type PetSpecies = 'horse' | 'plant' | 'other';

const HORSE_TYPE = 15;
const PLANT_TYPE = 16;
const GROOMED_HAIR = '2 -1 1 3 -1 1';

export const groomHorse = (paletteNumber: number, customParts = GROOMED_HAIR): string =>
  `${HORSE_TYPE} ${paletteNumber} FFFFFF 2 ${customParts}`;

export const findPetSpecies = ({ figure }: Pick<Avatar, 'figure'>): PetSpecies => {
  const typeId = Number.parseInt(figure, 10);
  if (typeId === HORSE_TYPE) return 'horse';
  return typeId === PLANT_TYPE ? 'plant' : 'other';
};

export const findPlant = (avatars: ReadonlyMap<number, Avatar>, petId: number): Avatar | undefined =>
  avatars
    .values()
    .find((avatar) => avatar.kind === 'pet' && avatar.accountId === petId && findPetSpecies(avatar) === 'plant');
