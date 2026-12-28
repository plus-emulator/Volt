import type { FurnitureDescriber, OfferDescriber } from '@volt/interface';
import type { CatalogueProduct } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';

interface OfferSources {
  readonly packedUrl: string;
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly locateImage: (path: string) => string;
}

const POSTER_CLASS = 'poster';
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

const loadProductTitles = async (url: string): Promise<ReadonlyMap<string, string>> => {
  const response = await fetch(url);
  const lines = (await response.text()).split('\n');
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
    const { iconUrl } = describeFurniture({ kind, typeId });
    if (patternImage) return locateImage(patternImage);
    return className === POSTER_CLASS ? iconUrl.replace(POSTER_CLASS, `${POSTER_CLASS}${variant}`) : iconUrl;
  };
  return (product: CatalogueProduct): string => {
    const { kind } = product;
    return kind === 'floor' || kind === 'wall'
      ? locateFurnitureIcon(kind, product)
      : locateImage(PRODUCT_IMAGES[kind]?.(product) ?? '');
  };
};

export const loadOfferDescriber = async (sources: OfferSources): Promise<OfferDescriber> => {
  const { locateImage, packedUrl } = sources;
  const [names, describeFurniture, titles, texts] = await Promise.all([
    sources.names,
    sources.loadDescriber(),
    loadProductTitles(`${packedUrl}/product-titles.txt`),
    sources.names.then((loadedNames) => loadFurnitureTexts(`${packedUrl}/furniture-descriptions.txt`, loadedNames)),
  ]);
  const locateIcon = createIconLocator(names, describeFurniture, locateImage);
  return ({ imagePath, productCode, products }) => {
    const [product] = products;
    const furniture = findFurniture(product);
    return {
      title: titles.get(productCode) ?? (furniture ? describeFurniture(furniture).title : productCode),
      text: (furniture && texts[furniture.kind].get(furniture.typeId)) ?? '',
      iconUrl: imagePath || !product ? locateImage(imagePath) : locateIcon(product),
    };
  };
};
