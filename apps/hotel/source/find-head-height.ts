import { type Avatar, findPetSpecies } from '@volt/world';

const HEAD_HEIGHT = 92;
const HORSE_HEAD_HEIGHT = 84;
const PET_HEAD_HEIGHT = 56;

export const findHeadHeight = (avatar: Avatar): number => {
  if (avatar.kind !== 'pet') return HEAD_HEIGHT;
  return findPetSpecies(avatar) === 'horse' ? HORSE_HEAD_HEIGHT : PET_HEAD_HEIGHT;
};
