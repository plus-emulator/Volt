import type { CatalogueOffer } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { GroupChoice } from './choose-group.ts';
import { isSoldOut } from './limited-supply.tsx';
import { PlacementBar } from './placement-bar.tsx';
import { SoldOutBar } from './sold-out-bar.tsx';
import styles from '../purchase/purchase-footer.module.css';
import type { HotelControls } from '../hotel-controls.ts';
import { Well } from '../well/well.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PurchaseBar, type PurchasePage } from './purchase-bar.tsx';

interface OfferFooterProps {
  readonly page: PurchasePage;
  readonly offer: CatalogueOffer | undefined;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'catalogue' | 'club' | 'contents' | 'links' | 'locateImage' | 'purse' | 'room'
  >;
  readonly groupChoice: GroupChoice | undefined;
  readonly badgeCode?: string | undefined;
}

export const OfferFooter = (props: OfferFooterProps) => {
  const readText = useWindowTexts();
  return (
    <Switch>
      <Match when={props.controls.catalogue.warehouse} keyed>
        {(warehouse) => <PlacementBar offer={props.offer} controls={warehouse} room={props.controls.room} />}
      </Match>
      <Match when={props.offer && isSoldOut(props.offer)}>
        <SoldOutBar />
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
        <footer class={styles['choice']} data-part="prompt">
          <Well>
            <strong class={styles['hint']}>{readText('catalog.purchase.select.info')}</strong>
          </Well>
        </footer>
      </Match>
    </Switch>
  );
};
