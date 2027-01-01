import { type LinkControls, writeOfferLink } from '../link-controls.ts';
import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-card.module.css';

interface FurniturePurchaseProps {
  readonly furniture: SelectedFurniture;
  readonly building: BuildingControls;
  readonly links: LinkControls;
}

export const FurniturePurchase = (props: FurniturePurchaseProps) => {
  const readText = useWindowTexts();
  const offerId = createMemo(() => props.building.loadShopOffer(props.furniture));
  return (
    <Loading>
      <Show when={offerId()}>
        {(id) => (
          <div class={styles['purchase']}>
            <PushButton onPress={() => props.links.follow(writeOfferLink(id()))}>
              <ArtIcon name="buy-one" title="" />
              {readText('infostand.button.buy')}
            </PushButton>
          </div>
        )}
      </Show>
    </Loading>
  );
};
