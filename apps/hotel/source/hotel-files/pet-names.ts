import type { PetNames, TextReplacer } from '@volt/interface';
import { HORSE_TYPE } from '@volt/world';

const SECTION_SEPARATOR = '\f';

export const readPetNames = (text: string, { search, show }: TextReplacer): PetNames => {
  const [petSection = '', trickSection = ''] = text.split(SECTION_SEPARATOR);
  const petNames = petSection.split('\n').map((line) => line.split('|'));
  const trickNames = trickSection.split('\n');
  const findType = (typeId: number): string => petNames[typeId]?.[0] ?? '';
  const nameType = (typeId: number): string => show(findType(typeId));
  const nameBreed = (typeId: number, breedNumber: number): string =>
    show(petNames[typeId]?.[breedNumber + 1] || findType(typeId));
  const findCommand = (trick: number): string => trickNames[trick] ?? '';
  return {
    searchType: (typeId) => search(findType(typeId)),
    nameType,
    nameBreed,
    nameFigure: (figure) => {
      const [typeId = 0, paletteNumber = 0] = figure.split(' ').map(Number);
      return typeId === HORSE_TYPE ? nameType(typeId) : nameBreed(typeId, paletteNumber);
    },
    nameTrick: (trick) => show(findCommand(trick)),
    findCommand,
  };
};
