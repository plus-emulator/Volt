import type { FurnitureDescriber, OfferTitle } from '@volt/interface';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';

interface OfferTitleSources {
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly idsUrl: string;
}

const FURNITURE_KINDS = ['floor', 'wall'] as const;

export const loadOfferTitles = async (sources: OfferTitleSources): Promise<readonly OfferTitle[]> => {
  const names = await sources.names;
  const [describe, offerIds] = await Promise.all([sources.loadDescriber(), loadFurnitureTexts(sources.idsUrl, names)]);
  return FURNITURE_KINDS.flatMap((kind) =>
    offerIds[kind]
      .entries()
      .filter(([, offerId]) => offerId !== '')
      .map(([typeId, offerId]) => {
        const described = describe({ kind, typeId });
        return {
          offerId: Number(offerId),
          className: names[kind].get(typeId)?.className ?? '',
          iconUrl: described.iconUrl,
          get title() {
            return described.title;
          },
          get searched() {
            return described.searched;
          },
        };
      })
      .toArray(),
  );
};
