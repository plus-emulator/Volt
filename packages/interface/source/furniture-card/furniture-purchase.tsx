import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { SelectedFurniture } from '../building-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { writeOfferLink } from '../link-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RentButtons } from '../rental/rent-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

interface FurniturePurchaseProps {
  readonly furniture: SelectedFurniture;
  readonly controls: Pick<HotelControls, 'building' | 'links' | 'rentals'>;
}

const OfferButtons = (props: FurniturePurchaseProps) => {
  const readText = useWindowTexts();
  const { building, links } = props.controls;
  const shopOfferId = createMemo(() => building.loadShopOffer(props.furniture));
  const rentOfferId = createMemo(() => building.loadRentOffer(props.furniture));
  return (
    <Loading>
      <Show when={shopOfferId()}>
        {(id) => (
          <div class={styles['purchase']}>
            <PushButton onPress={() => links.follow(writeOfferLink(id()))}>
              <ArtIcon name="buy-one" title="" />
              {readText('infostand.button.buy')}
            </PushButton>
          </div>
        )}
      </Show>
      <Show when={rentOfferId()}>
        {(id) => (
          <div class={styles['purchase']}>
            <PushButton onPress={() => links.follow(writeOfferLink(id()))}>
              {readText('infostand.button.rent')}
            </PushButton>
          </div>
        )}
      </Show>
    </Loading>
  );
};

export const FurniturePurchase = (props: FurniturePurchaseProps) => (
  <Show when={props.furniture.rental} fallback={<OfferButtons {...props} />}>
    <div class={[styles['purchase'], styles['rentals']]}>
      <RentButtons
        furniture={props.furniture}
        place="room"
        building={props.controls.building}
        rentals={props.controls.rentals}
      />
    </div>
  </Show>
);
