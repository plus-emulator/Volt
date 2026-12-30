import type { CatalogueOffer } from '@volt/world';
import type { FurniturePainterLoader } from '../furniture-painter.ts';

const FRONT_ROTATION = 2;

export type OfferPainting = () => Promise<ImageData | undefined>;

export const paintOffer = (
  loadFurniturePainter: FurniturePainterLoader,
  { products: [product, ...others] }: CatalogueOffer,
): OfferPainting | undefined => {
  if (others.length > 0 || (product?.kind !== 'floor' && product?.kind !== 'wall')) return undefined;
  const { kind, typeId, variant } = product;
  return async () => {
    const painter = await loadFurniturePainter({ kind, typeId, state: variant });
    const rotation = painter?.rotations.includes(FRONT_ROTATION) ? FRONT_ROTATION : painter?.rotations[0];
    return rotation === undefined ? undefined : painter?.paint(rotation, variant);
  };
};
