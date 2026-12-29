import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { BuildingControls, SelectedFurniture } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './furniture-card.module.css';

interface FurniturePurchaseProps {
  readonly furniture: SelectedFurniture;
  readonly building: BuildingControls;
}

export const FurniturePurchase = (props: FurniturePurchaseProps) => {
  const offerId = createMemo(() => props.building.loadShopOffer(props.furniture));
  return (
    <Loading>
      <Show when={offerId()}>
        {(id) => (
          <div class={styles['purchase']}>
            <PushButton onPress={() => props.building.openShopOffer(id())}>
              <ArtIcon name="buy-one" title="" />
              Buy one
            </PushButton>
          </div>
        )}
      </Show>
    </Loading>
  );
};
