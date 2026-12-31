import type { CatalogueOffer, CatalogueProduct, CataloguePage } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';

export const RECOLOR_LAYOUT = 'recolorable_furniture';

interface RecoloredPage {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export interface Recoloring {
  readonly product: Accessor<CatalogueProduct | undefined>;
  readonly paintedOffer: Accessor<CatalogueOffer | undefined>;
  readonly paint: (offer: CatalogueOffer) => CatalogueOffer;
  readonly chooseColor: (color: string) => void;
}

export const createRecoloring = (props: RecoloredPage, offer: Accessor<CatalogueOffer | undefined>): Recoloring => {
  const [color, chooseColor] = createSignal('');
  const paint = (plainOffer: CatalogueOffer): CatalogueOffer => {
    const [product, ...otherProducts] = plainOffer.products;
    if (color() === '' || !product) return plainOffer;
    return { ...plainOffer, products: [{ ...product, variant: color() }, ...otherProducts] };
  };
  return {
    product: () =>
      props.controls.warehouse && props.page.layout === RECOLOR_LAYOUT ? offer()?.products[0] : undefined,
    paintedOffer: createMemo(() => {
      const chosenOffer = offer();
      return chosenOffer && paint(chosenOffer);
    }),
    paint,
    chooseColor,
  };
};
