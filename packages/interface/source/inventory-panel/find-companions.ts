import type { OwnedCompanion } from '@volt/world';
import type { PetNames } from '../companion-controls.ts';

export interface CompanionQuery {
  readonly text: string;
  readonly typeId: number;
}

export const EVERY_TYPE = -1;

export const readPetType = (figure: string): number => Number.parseInt(figure, 10);

export const findCompanions = (
  companions: readonly OwnedCompanion[],
  { text, typeId }: CompanionQuery,
  petNames: PetNames | undefined,
): readonly OwnedCompanion[] => {
  const wantedText = text.trim().toLowerCase();
  return companions.filter(
    ({ figure, name }) =>
      (typeId === EVERY_TYPE || readPetType(figure) === typeId) &&
      `${name}\n${petNames?.nameType(readPetType(figure)) ?? ''}`.toLowerCase().includes(wantedText),
  );
};
