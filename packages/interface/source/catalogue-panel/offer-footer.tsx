import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { ClubOnlyBar } from './club-only-bar.tsx';
import type { GroupChoice } from './choose-group.ts';
import { PlacementBar } from './placement-bar.tsx';
import styles from './purchase-footer.module.css';
import { PushButton } from '../push-button/push-button.tsx';
import { PurchaseBar } from './purchase-bar.tsx';

interface OfferFooterProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer | undefined;
  readonly controls: CatalogueControls;
  readonly groupChoice: GroupChoice | undefined;
}

export const OfferFooter = (props: OfferFooterProps) => {
  const isClubMember = followSource(props.controls.club.club, ({ membership }) => (membership?.minutesLeft ?? 0) > 0);
  return (
    <Switch>
      <Match when={props.controls.warehouse} keyed>
        {(warehouse) => <PlacementBar offer={props.offer} controls={warehouse} />}
      </Match>
      <Match when={props.offer && props.offer.clubLevel > 0 && !isClubMember()}>
        <ClubOnlyBar catalogue={props.controls.catalogue} />
      </Match>
      <Match when={props.offer} keyed>
        {(offer) => (
          <PurchaseBar page={props.page} offer={offer} controls={props.controls} groupChoice={props.groupChoice} />
        )}
      </Match>
      <Match when={!props.offer}>
        <footer class={styles['purchase']} data-stretched>
          <PushButton isDisabled onPress={() => undefined}>
            Select an item!
          </PushButton>
        </footer>
      </Match>
    </Switch>
  );
};
