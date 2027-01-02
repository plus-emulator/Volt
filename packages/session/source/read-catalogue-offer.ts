import type { CatalogueOffer as OfferEntry, CatalogueProduct as ProductEntry } from '@volt/protocol';
import type { CatalogueOffer, CatalogueProduct } from '@volt/world';
import { keepImageName, keepImagePath } from './image-names.ts';

const PRODUCT_KINDS: ReadonlyMap<string, CatalogueProduct['kind']> = new Map([
  ['s', 'floor'],
  ['i', 'wall'],
  ['e', 'effect'],
  ['b', 'badge'],
  ['r', 'bot'],
  ['p', 'pet'],
  ['habbicon', 'habbicon'],
]);

const readProducts = (entries: readonly ProductEntry[]): readonly CatalogueProduct[] =>
  entries.flatMap((entry) => {
    const kind = PRODUCT_KINDS.get(entry.kind);
    if (!kind) return [];
    return [{ ...entry, kind, variant: kind === 'badge' ? keepImageName(entry.variant) : entry.variant }];
  });

export const readCatalogueOffer = (entry: OfferEntry): CatalogueOffer => ({
  id: entry.id,
  productCode: entry.productCode,
  credits: entry.credits,
  points: entry.points,
  pointsType: entry.pointsType,
  products: readProducts(entry.products),
  clubLevel: entry.clubLevel,
  isRental: entry.isRental,
  canGift: entry.canGift,
  canChooseQuantity: entry.canChooseQuantity,
  imagePath: keepImagePath(entry.imagePath),
});
