import type { FurnitureDescriber, OfferDescriber } from '@volt/interface';
import type { CatalogueProduct } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';
import { loadText } from './load-text.ts';

interface OfferSources {
  readonly packedUrl: string;
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly locateImage: (path: string) => string;
  readonly onFailure: () => void;
}

const PATTERN_IMAGES: Readonly<Record<string, (variant: string) => string>> = {
  floor: (variant) => `catalogue/th_floor_${variant}.png`,
  wallpaper: (variant) => `catalogue/th_wall_${variant}.png`,
  landscape: (variant) => `catalogue/th_landscape_${variant.replace('.', '_')}_001.png`,
};
const PRODUCT_IMAGES: Readonly<Partial<Record<CatalogueProduct['kind'], (product: CatalogueProduct) => string>>> = {
  badge: ({ variant }) => `album1584/${variant}.gif`,
  effect: ({ typeId }) => `effects/fx_icon_${typeId}.png`,
};

const findFurniture = (product: CatalogueProduct | undefined): Parameters<FurnitureDescriber>[0] | undefined => {
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { kind: product.kind, typeId: product.typeId };
};

const loadProductTitles = async (url: string, onFailure: () => void): Promise<ReadonlyMap<string, string>> => {
  const lines = (await loadText(url, onFailure)).split('\n');
  return new Map(
    lines.map((line) => {
      const separator = line.indexOf('|');
      return [line.slice(0, separator), line.slice(separator + 1)];
    }),
  );
};

const createIconLocator = (
  names: FurnitureNames,
  describeFurniture: FurnitureDescriber,
  locateImage: OfferSources['locateImage'],
) => {
  const locateFurnitureIcon = (kind: 'floor' | 'wall', { typeId, variant }: CatalogueProduct): string => {
    const className = names[kind].get(typeId)?.className ?? '';
    const patternImage = kind === 'wall' ? PATTERN_IMAGES[className]?.(variant) : undefined;
    return patternImage ? locateImage(patternImage) : describeFurniture({ kind, typeId, state: variant }).iconUrl;
  };
  return (product: CatalogueProduct): string => {
    const { kind } = product;
    return kind === 'floor' || kind === 'wall'
      ? locateFurnitureIcon(kind, product)
      : locateImage(PRODUCT_IMAGES[kind]?.(product) ?? '');
  };
};

export const loadOfferDescriber = async (sources: OfferSources): Promise<OfferDescriber> => {
  const { locateImage, onFailure, packedUrl } = sources;
  const [names, describeFurniture, titles, texts] = await Promise.all([
    sources.names,
    sources.loadDescriber(),
    loadProductTitles(`${packedUrl}/product-titles.txt`, onFailure),
    sources.names.then((loadedNames) =>
      loadFurnitureTexts(`${packedUrl}/furniture-descriptions.txt`, loadedNames, onFailure),
    ),
  ]);
  const locateIcon = createIconLocator(names, describeFurniture, locateImage);
  return ({ imagePath, productCode, products }) => {
    const [product] = products;
    const furniture = findFurniture(product);
    const productTitle = furniture ? describeFurniture(furniture).title : productCode;
    return {
      title: titles.get(productCode) ?? (products.length > 1 ? 'Bundle' : productTitle),
      text: (furniture && texts[furniture.kind].get(furniture.typeId)) ?? '',
      iconUrl: imagePath || !product ? locateImage(imagePath) : locateIcon(product),
    };
  };
};
