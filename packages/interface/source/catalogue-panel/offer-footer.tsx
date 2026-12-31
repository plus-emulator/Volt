import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { ClubOnlyBar } from './club-only-bar.tsx';
import type { GroupChoice } from './choose-group.ts';
import { isSoldOut } from './limited-supply.tsx';
import { PlacementBar } from './placement-bar.tsx';
import { SoldOutBar } from './sold-out-bar.tsx';
import styles from './purchase-footer.module.css';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PurchaseBar } from './purchase-bar.tsx';

interface OfferFooterProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer | undefined;
  readonly controls: CatalogueControls;
  readonly groupChoice: GroupChoice | undefined;
  readonly badgeCode?: string | undefined;
}

export const OfferFooter = (props: OfferFooterProps) => {
  const readText = useWindowTexts();
  const isClubMember = followSource(props.controls.club.club, ({ membership }) => (membership?.minutesLeft ?? 0) > 0);
  return (
    <Switch>
      <Match when={props.controls.warehouse} keyed>
        {(warehouse) => <PlacementBar offer={props.offer} controls={warehouse} />}
      </Match>
      <Match when={props.offer && isSoldOut(props.offer)}>
        <SoldOutBar />
      </Match>
      <Match when={props.offer && props.offer.clubLevel > 0 && !isClubMember()}>
        <ClubOnlyBar catalogue={props.controls.catalogue} />
      </Match>
      <Match when={props.offer} keyed>
        {(offer) => (
          <PurchaseBar
            page={props.page}
            offer={offer}
            controls={props.controls}
            groupChoice={props.groupChoice}
            badgeCode={props.badgeCode}
          />
        )}
      </Match>
      <Match when={!props.offer}>
        <footer class={styles['choice']}>
          <Well>
            <strong class={styles['hint']}>{readText('catalog.purchase.select.info')}</strong>
          </Well>
        </footer>
      </Match>
    </Switch>
  );
};
