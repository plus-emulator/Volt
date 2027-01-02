import type { FurnitureDescriber, OfferDescriber } from '@volt/interface';
import { type CatalogueOffer, type CatalogueProduct, findAddedBadge, findSingleProduct } from '@volt/world';
import { nameEffectIcon } from './effect-controls.ts';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import type { HotelTexts } from '../hotel-files/hotel-texts.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { readMessageTexts } from '../hotel-files/message-texts.ts';
import type { ArtSources } from '../room-view/room-art.ts';

interface OfferSources {
  readonly artSources: Pick<ArtSources, 'assetUrl' | 'locateBadge' | 'names'>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly texts: HotelTexts;
  readonly locateImage: (path: string) => string;
}

const PATTERN_IMAGES: Readonly<Record<string, (variant: string) => string>> = {
  floor: (variant) => `catalogue/th_floor_${variant}.png`,
  wallpaper: (variant) => `catalogue/th_wall_${variant}.png`,
  landscape: (variant) => `catalogue/th_landscape_${variant.replace('.', '_')}_001.png`,
};

const findFurniture = (product: CatalogueProduct | undefined): Parameters<FurnitureDescriber>[0] | undefined => {
  if (product?.kind !== 'floor' && product?.kind !== 'wall') return undefined;
  return { kind: product.kind, typeId: product.typeId, state: product.variant };
};

const createIconLocator = (
  names: FurnitureNames,
  describeFurniture: FurnitureDescriber,
  { artSources: { locateBadge }, locateImage }: OfferSources,
) => {
  const locateFurnitureIcon = (kind: 'floor' | 'wall', { typeId, variant }: CatalogueProduct): string => {
    const className = names[kind].get(typeId)?.className ?? '';
    const patternImage = kind === 'wall' ? PATTERN_IMAGES[className]?.(variant) : undefined;
    return patternImage ? locateImage(patternImage) : describeFurniture({ kind, typeId, state: variant }).iconUrl;
  };
  return (product: CatalogueProduct): string => {
    const { kind, typeId, variant } = product;
    if (kind === 'floor' || kind === 'wall') return locateFurnitureIcon(kind, product);
    if (kind === 'effect') return locateImage(nameEffectIcon(typeId));
    return kind === 'badge' && variant ? locateBadge(variant) : '';
  };
};

export const loadOfferDescriber = async (sources: OfferSources): Promise<OfferDescriber> => {
  const { artSources, locateImage, texts } = sources;
  const [names, describeFurniture, productTitles, effectTitles] = await Promise.all([
    artSources.names,
    sources.loadDescriber(),
    loadText(`${artSources.assetUrl}/packed/product-titles.txt`),
    sources.texts.loadEffectTitles(),
  ]);
  const titles = readMessageTexts(productTitles, '|');
  const locateIcon = createIconLocator(names, describeFurniture, sources);
  const { show } = texts.replacer;
  const nameProduct = (product: CatalogueProduct | undefined): string | undefined => {
    const furniture = findFurniture(product);
    if (furniture) return describeFurniture(furniture).title;
    return product?.kind === 'effect' ? effectTitles.get(`fx_${product.typeId}`) : undefined;
  };
  return (offer: CatalogueOffer) => {
    const { imagePath, productCode } = offer;
    const product = findSingleProduct(offer);
    const badge = findAddedBadge(offer);
    const [title, text] = titles.get(productCode)?.split('|') ?? [];
    const icon = product ? locateIcon(product) : '';
    return {
      get text() {
        return text && show(text);
      },
      get title() {
        return (title && show(title)) ?? nameProduct(product) ?? productCode;
      },
      iconUrl: imagePath ? locateImage(imagePath) : icon,
      badgeUrl: badge && artSources.locateBadge(badge),
    };
  };
};
