import type { PetNameRefusal } from '@volt/world';
import type { TextReader } from './window-texts.tsx';

const REFUSAL_KEYS = {
  tooLong: 'catalog.alert.petname.long',
  tooShort: 'catalog.alert.petname.short',
  forbiddenCharacters: 'catalog.alert.petname.chars',
  forbiddenWords: 'catalog.alert.petname.bobba',
} as const satisfies Record<PetNameRefusal['reason'], string>;

export const describePetNameRefusal = (readText: TextReader, { detail, reason }: PetNameRefusal): string => {
  const key = REFUSAL_KEYS[reason];
  return detail === '' ? readText(key) : readText(`${key}.additionalInfo`, { additional_info: detail });
};
