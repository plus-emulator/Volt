import { RARITY_TEXT_KEYS } from '../window-text-keys/rarity-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';

export const nameRarity = (readText: TextReader, rarity: number): string => {
  const key = RARITY_TEXT_KEYS.find((listed) => listed === `infostand.pet.raritylevel.${rarity}`);
  return key ? readText(key) : String(rarity);
};
