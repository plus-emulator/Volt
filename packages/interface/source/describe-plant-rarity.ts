const RAREST = 'Mythic';
const RARITIES = [
  'Abundant',
  'Very common',
  'Common',
  'Plentiful',
  'Sporadic',
  'Infrequent',
  'Not too common',
  'Uncommon',
  'Scarce',
  'Legendary',
];

export const describePlantRarity = (rarity: number): string => RARITIES[rarity] ?? RAREST;
