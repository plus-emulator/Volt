import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { GroupChoice } from './choose-group.ts';
import { PlacementBar } from './placement-bar.tsx';
import { PurchaseBar } from './purchase-bar.tsx';

interface OfferFooterProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer | undefined;
  readonly controls: CatalogueControls;
  readonly groupChoice: GroupChoice | undefined;
}

export const OfferFooter = (props: OfferFooterProps) => (
  <Switch>
    <Match when={props.controls.warehouse}>
      {(warehouse) => <PlacementBar offer={props.offer} controls={warehouse()} />}
    </Match>
    <Match when={props.offer} keyed>
      {(offer) => (
        <PurchaseBar page={props.page} offer={offer} controls={props.controls} groupChoice={props.groupChoice} />
      )}
    </Match>
  </Switch>
);
