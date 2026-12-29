import type { PetNames } from '@volt/interface';
import { loadText } from './load-text.ts';

const SECTION_SEPARATOR = '\f';
const INDIVIDUAL_TYPES = new Set([15, 16]);

export const loadPetNames = async (url: string): Promise<PetNames> => {
  const [petSection = '', trickSection = ''] = (await loadText(url)).split(SECTION_SEPARATOR);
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
      return INDIVIDUAL_TYPES.has(typeId) ? nameType(typeId) : nameBreed(typeId, paletteNumber);
    },
    nameTrick: (trick) => trickNames[trick] ?? '',
  };
};
