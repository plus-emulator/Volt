import type { OwnedCompanion } from '@volt/world';

export interface CompanionQuery {
  readonly text: string;
  readonly typeId: number;
}

export const EVERY_TYPE = -1;

export const readPetType = (figure: string): number => Number.parseInt(figure, 10);

export const findCompanions = (
  companions: readonly OwnedCompanion[],
  { text, typeId }: CompanionQuery,
): readonly OwnedCompanion[] => {
  const wantedText = text.trim().toLowerCase();
  return companions.filter(
    ({ figure, name }) =>
      name.toLowerCase().includes(wantedText) && (typeId === EVERY_TYPE || readPetType(figure) === typeId),
  );
};
