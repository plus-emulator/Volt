import type { CatalogueOffer } from '@volt/world';

export const METALS = ['g', 's', 'b'] as const;

export type Metal = (typeof METALS)[number];

const METAL_ENDING = /^(?!.*prizetrophy_2011_)(.*)_(g|s|b)$/;
const METAL_COLORS: Readonly<Record<Metal, string>> = { g: 'ffcc00', s: 'cccccc', b: 'cc6600' };

export type TrophyModel = Partial<Record<Metal, CatalogueOffer>>;

export const findMetalColor = (metal: Metal): string => METAL_COLORS[metal];

const isMetal = (letter: string | undefined): letter is Metal => METALS.some((metal) => metal === letter);

export const groupByMetal = (offers: readonly CatalogueOffer[]): readonly TrophyModel[] => {
  const models = new Map<string, TrophyModel>();
  for (const offer of offers) {
    const [, name = offer.productCode, ending] = METAL_ENDING.exec(offer.productCode) ?? [];
    models.set(name, { ...models.get(name), [isMetal(ending) ? ending : METALS[0]]: offer });
  }
  return [...models.values()];
};

export const findTrophy = (model: TrophyModel | undefined, metal: Metal): CatalogueOffer | undefined =>
  model?.[metal] ?? METALS.map((known) => model?.[known]).find(Boolean);
