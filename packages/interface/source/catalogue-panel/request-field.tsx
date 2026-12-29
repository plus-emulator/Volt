import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import { BadgeRequest } from './badge-request.tsx';
import { ColorRequest } from './color-request.tsx';

interface RequestFieldProps {
  readonly layout: CataloguePage['layout'];
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
  readonly onChange: (request: string) => void;
}

const LONGEST_INSCRIPTION = 300;
const REQUEST_LAYOUTS = new Set(['badge_display', 'recolorable_furniture', 'trophies']);

export const hasRequestField = (layout: CataloguePage['layout']): boolean => REQUEST_LAYOUTS.has(layout);

export const RequestField = (props: RequestFieldProps) => (
  <Switch>
    <Match when={props.layout === 'badge_display'}>
      <BadgeRequest controls={props.controls.badges} onChange={props.onChange} />
    </Match>
    <Match when={props.layout === 'recolorable_furniture' && props.offer.products[0]}>
      {(product) => <ColorRequest product={product()} controls={props.controls} onChange={props.onChange} />}
    </Match>
    <Match when={props.layout === 'trophies'}>
      <TextField
        type="text"
        label="Inscription"
        longestText={LONGEST_INSCRIPTION}
        onInput={(inscription) => props.onChange(inscription.trim())}
      />
    </Match>
  </Switch>
);
