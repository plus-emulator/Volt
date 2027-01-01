import type { CatalogueOffer, CatalogueProduct, CataloguePage } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';

export const RECOLOR_LAYOUT = 'recolorable_furniture';

interface RecoloredPage {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'catalogue'>;
}

export interface Recoloring {
  readonly product: Accessor<CatalogueProduct | undefined>;
  readonly paintedOffer: Accessor<CatalogueOffer | undefined>;
  readonly paint: (offer: CatalogueOffer) => CatalogueOffer;
  readonly chooseColor: (color: string) => void;
}

export const changeVariant = (offer: CatalogueOffer, variant: string): CatalogueOffer => {
  const [product, ...otherProducts] = offer.products;
  return variant === '' || !product ? offer : { ...offer, products: [{ ...product, variant }, ...otherProducts] };
};

export const createRecoloring = (props: RecoloredPage, offer: Accessor<CatalogueOffer | undefined>): Recoloring => {
  const [color, chooseColor] = createSignal('');
  const paint = (plainOffer: CatalogueOffer): CatalogueOffer => changeVariant(plainOffer, color());
  return {
    product: () =>
      props.controls.catalogue.warehouse && props.page.layout === RECOLOR_LAYOUT ? offer()?.products[0] : undefined,
    paintedOffer: createMemo(() => {
      const chosenOffer = offer();
      return chosenOffer && paint(chosenOffer);
    }),
    paint,
    chooseColor,
  };
};
