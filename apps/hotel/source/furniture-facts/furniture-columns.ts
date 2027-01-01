import type { BuildingControls, FurnitureDescriptionFinder, FurnitureTraitFinder } from '@volt/interface';
import { POSTER_CLASS } from '../hotel-files/furniture-names.ts';
import type { FurnitureTexts } from './furniture-texts.ts';
import { keepLoaded } from '../hotel-files/keep-loaded.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { readMessageTexts } from '../hotel-files/message-texts.ts';
import type { ArtSources } from '../room-view/room-art.ts';

type ColumnLoaders = Pick<BuildingControls, 'loadClassifier' | 'loadDescriptions' | 'loadShopOffer' | 'loadTraits'>;

export const createColumnLoaders = (artSources: Pick<ArtSources, 'assetUrl' | 'names'>): ColumnLoaders => {
  const loadColumn = async (fileName: string): Promise<FurnitureTexts> => {
    const { loadFurnitureTexts } = await import('./furniture-facts.ts');
    return loadFurnitureTexts(`${artSources.assetUrl}/packed/${fileName}`, await artSources.names);
  };
  const loadShopOffers = keepLoaded(() => loadColumn('shop-offer-ids.txt'));
  return {
    loadClassifier: keepLoaded(async () => {
      const { loadFurnitureClassifier } = await import('./furniture-facts.ts');
      return loadFurnitureClassifier(`${artSources.assetUrl}/packed`, await artSources.names);
    }),
    loadTraits: keepLoaded(async (): Promise<FurnitureTraitFinder> => {
      const { splitFurnitureTexts } = await import('./furniture-facts.ts');
      const traits = splitFurnitureTexts(await loadColumn('furniture-traits.txt'), ' ');
      return ({ kind, typeId }, trait) => traits[kind].get(typeId)?.includes(trait) ?? false;
    }),
    loadDescriptions: keepLoaded(async (): Promise<FurnitureDescriptionFinder> => {
      const [descriptions, posterDescriptions, names] = await Promise.all([
        loadColumn('furniture-descriptions.txt'),
        loadText(`${artSources.assetUrl}/packed/poster-descriptions.txt`).then((text) => readMessageTexts(text)),
        artSources.names,
      ]);
      return ({ kind, state = '', typeId }) =>
        (names[kind].get(typeId)?.className === POSTER_CLASS && posterDescriptions.get(state)) ||
        (descriptions[kind].get(typeId) ?? '');
    }),
    loadShopOffer: async ({ kind, typeId }) => {
      const offers = await loadShopOffers();
      return Number(offers[kind].get(typeId)) || undefined;
    },
  };
};
