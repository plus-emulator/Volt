import type { FurnitureDescriber, OfferDescriber } from '@volt/interface';
import { type CatalogueOffer, type CatalogueProduct, findAddedBadge, findSingleProduct, isBundle } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import type { HotelTexts } from './hotel-texts.ts';
import { loadText } from './load-text.ts';
import { readMessageTexts } from './message-texts.ts';

interface OfferSources {
  readonly packedUrl: string;
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly loadEffectTitles: HotelTexts['loadEffectTitles'];
  readonly locateImage: (path: string) => string;
}

const PATTERN_IMAGES: Readonly<Record<string, (variant: string) => string>> = {
  floor: (variant) => `catalogue/th_floor_${variant}.png`,
  wallpaper: (variant) => `catalogue/th_wall_${variant}.png`,
  landscape: (variant) => `catalogue/th_landscape_${variant.replace('.', '_')}_001.png`,
};
const PRODUCT_IMAGES: Readonly<Partial<Record<CatalogueProduct['kind'], (product: CatalogueProduct) => string>>> = {
  badge: ({ variant }) => variant && `album1584/${variant}.gif`,
  effect: ({ typeId }) => `effects/fx_icon_${typeId}.png`,
};

const findFurniture = (product: CatalogueProduct | undefined): Parameters<FurnitureDescriber>[0] | undefined => {
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { kind: product.kind, typeId: product.typeId, state: product.variant };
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
    if (kind === 'floor' || kind === 'wall') return locateFurnitureIcon(kind, product);
    const image = PRODUCT_IMAGES[kind]?.(product);
    return image ? locateImage(image) : '';
  };
};

export const loadOfferDescriber = async (sources: OfferSources): Promise<OfferDescriber> => {
  const { locateImage, packedUrl } = sources;
  const [names, describeFurniture, productTitles, effectTitles] = await Promise.all([
    sources.names,
    sources.loadDescriber(),
    loadText(`${packedUrl}/product-titles.txt`),
    sources.loadEffectTitles(),
  ]);
  const titles = readMessageTexts(productTitles, '|');
  const locateIcon = createIconLocator(names, describeFurniture, locateImage);
  const nameProduct = (product: CatalogueProduct | undefined): string | undefined => {
    const furniture = findFurniture(product);
    if (furniture) return describeFurniture(furniture).title;
    return product?.kind === 'effect' ? effectTitles.get(`fx_${product.typeId}`) : undefined;
  };
  const nameOffer = (offer: CatalogueOffer): string =>
    isBundle(offer) ? 'Bundle' : (nameProduct(findSingleProduct(offer)) ?? offer.productCode);
  return (offer) => {
    const { imagePath, productCode } = offer;
    const product = findSingleProduct(offer);
    const badge = findAddedBadge(offer);
    const [title, text] = titles.get(productCode)?.split('|') ?? [];
    const icon = product ? locateIcon(product) : '';
    return {
      text,
      title: title ?? nameOffer(offer),
      iconUrl: imagePath ? locateImage(imagePath) : icon,
      badgeUrl: badge && locateImage(`album1584/${badge}.gif`),
    };
  };
};
