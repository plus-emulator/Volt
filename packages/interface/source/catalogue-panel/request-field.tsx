import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ColorRequest } from './color-request.tsx';
import { RECOLOR_LAYOUT } from './create-recoloring.ts';
import { TrophyInscription } from './trophy-inscription.tsx';
import type { HotelControls } from '../hotel-controls.ts';

interface RequestFieldProps {
  readonly page: Pick<CataloguePage, 'layout' | 'texts'>;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<HotelControls, 'contents' | 'links'>;
  readonly onChange: (request: string) => void;
}

const REQUEST_LAYOUTS = new Set([RECOLOR_LAYOUT, 'trophies']);

export const hasRequestField = (layout: CataloguePage['layout']): boolean => REQUEST_LAYOUTS.has(layout);

export const RequestField = (props: RequestFieldProps) => (
  <Switch>
    <Match when={props.page.layout === RECOLOR_LAYOUT && props.offer.products[0]}>
      {(product) => <ColorRequest product={product()} controls={props.controls} onChange={props.onChange} />}
    </Match>
    <Match when={props.page.layout === 'trophies'}>
      <TrophyInscription label={props.page.texts[1]} links={props.controls.links} onChange={props.onChange} />
    </Match>
  </Switch>
);
