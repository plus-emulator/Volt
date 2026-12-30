import type { BuildingControls, FurnitureDescriptionFinder, FurnitureTraitFinder } from '@volt/interface';
import type { FurnitureTexts } from './furniture-texts.ts';
import { keepLoaded } from './keep-loaded.ts';
import type { ArtSources } from './room-art.ts';

type ColumnLoaders = Pick<BuildingControls, 'loadClassifier' | 'loadDescriptions' | 'loadShopOffer' | 'loadTraits'>;

export const createColumnLoaders = (artSources: Pick<ArtSources, 'assetUrl' | 'names'>): ColumnLoaders => {
  const loadColumn = async (fileName: string): Promise<FurnitureTexts> => {
    const { loadFurnitureTexts } = await import('./furniture-texts.ts');
    return loadFurnitureTexts(`${artSources.assetUrl}/packed/${fileName}`, await artSources.names);
  };
  const loadShopOffers = keepLoaded(() => loadColumn('shop-offer-ids.txt'));
  return {
    loadClassifier: keepLoaded(async () => {
      const { loadFurnitureClassifier } = await import('./load-furniture-classifier.ts');
      return loadFurnitureClassifier(`${artSources.assetUrl}/packed`, await artSources.names);
    }),
    loadTraits: keepLoaded(async (): Promise<FurnitureTraitFinder> => {
      const [lines, { splitFurnitureTexts }] = await Promise.all([
        loadColumn('furniture-traits.txt'),
        import('./furniture-texts.ts'),
      ]);
      const traits = splitFurnitureTexts(lines, ' ');
      return ({ kind, typeId }, trait) => traits[kind].get(typeId)?.includes(trait) ?? false;
    }),
    loadDescriptions: keepLoaded(async (): Promise<FurnitureDescriptionFinder> => {
      const descriptions = await loadColumn('furniture-descriptions.txt');
      return ({ kind, typeId }) => descriptions[kind].get(typeId) ?? '';
    }),
    loadShopOffer: async ({ kind, typeId }) => {
      const offers = await loadShopOffers();
      return Number(offers[kind].get(typeId)) || undefined;
    },
  };
};
