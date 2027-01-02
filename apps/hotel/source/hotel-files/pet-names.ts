import type { PetNames } from '@volt/interface';
import { HORSE_TYPE } from '@volt/world';

const SECTION_SEPARATOR = '\f';

export const readPetNames = (text: string): PetNames => {
  const [petSection = '', trickSection = ''] = text.split(SECTION_SEPARATOR);
  const petNames = petSection.split('\n').map((line) => line.split('|'));
  const trickNames = trickSection.split('\n');
  const nameType = (typeId: number): string => petNames[typeId]?.[0] ?? '';
  const nameBreed = (typeId: number, breedNumber: number): string =>
    petNames[typeId]?.[breedNumber + 1] || nameType(typeId);
  return {
    nameType,
    nameBreed,
    nameFigure: (figure) => {
      const [typeId = 0, paletteNumber = 0] = figure.split(' ').map(Number);
      return typeId === HORSE_TYPE ? nameType(typeId) : nameBreed(typeId, paletteNumber);
    },
    nameTrick: (trick) => trickNames[trick] ?? '',
  };
};
