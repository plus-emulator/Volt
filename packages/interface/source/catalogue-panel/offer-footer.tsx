import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Show, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { GroupChoice } from './choose-group.ts';
import { PlacementBar } from './placement-bar.tsx';
import { PurchaseBar } from './purchase-bar.tsx';

const UNSOLD_LAYOUTS = new Set(['badge_display', 'guild_forum', 'recolorable_furniture', 'roomads']);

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
        <Show when={!UNSOLD_LAYOUTS.has(props.page.layout)} fallback={<p>This client cannot buy this yet.</p>}>
          <PurchaseBar page={props.page} offer={offer} controls={props.controls} groupChoice={props.groupChoice} />
        </Show>
      )}
    </Match>
  </Switch>
);
