import type { PetNameRefusal } from '@volt/world';
import type { TextReader } from './window-texts.tsx';

const REFUSAL_NAMES = {
  tooLong: 'long',
  tooShort: 'short',
  forbiddenCharacters: 'chars',
  forbiddenWords: 'bobba',
} as const satisfies Record<PetNameRefusal['reason'], string>;

export const describePetNameRefusal = (readText: TextReader, { detail, reason }: PetNameRefusal): string => {
  const name = REFUSAL_NAMES[reason];
  return detail === ''
    ? readText(`catalog.alert.petname.${name}`)
    : readText(`catalog.alert.petname.${name}.additionalInfo`, { additional_info: detail });
};
