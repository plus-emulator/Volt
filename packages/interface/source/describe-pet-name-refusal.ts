import type { PetNameRefusal } from '@volt/world';

const NAME_REFUSALS: Readonly<Record<PetNameRefusal['reason'], (detail: string) => string>> = {
  tooLong: (longest) => `This name is too long. Use at most ${longest} letters.`,
  tooShort: (shortest) => `This name is too short. Use at least ${shortest} letters.`,
  forbiddenCharacters: () => 'Use only letters and digits in the name.',
  forbiddenWords: () => 'The hotel does not allow this name.',
};

export const describePetNameRefusal = ({ detail, reason }: PetNameRefusal): string => NAME_REFUSALS[reason](detail);
