import type { OpenedGiftContent } from '@volt/world';
import { createMemo, Loading, onSettled, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './opened-gift-panel.module.css';

interface OpenedGiftPanelProps {
  readonly gift: OpenedGiftContent;
  readonly building: BuildingControls;
  readonly onGiveBack: (recipientName: string) => void;
  readonly onClose: () => void;
}

export const OpenedGiftPanel = (props: OpenedGiftPanelProps) => {
  const describer = createMemo(() => props.building.loadDescriber());
  const description = () => describer()(props.gift.product);
  const owned = followSource(props.building.inventory, ({ furniture }) => furniture?.get(props.gift.furnitureId));
  const store = (): void => {
    props.building.pickUp({ kind: props.gift.product.kind, id: props.gift.furnitureId });
    props.onClose();
  };
  const giveBack = (senderName: string): void => {
    props.onGiveBack(senderName);
    props.onClose();
  };
  onSettled(() => {
    if (!props.building.inventory.furniture) props.building.requestInventory();
  });
  return (
    <Panel title="Your gift" onClose={props.onClose}>
      <div class={styles['gift']}>
        <Loading fallback="…">
          <div class={styles['product']}>
            <img src={description().iconUrl} alt="" />
            <strong>{description().title}</strong>
          </div>
        </Loading>
        <p class={styles['place']}>{props.gift.isInRoom ? 'It stands in the room.' : 'It is in your inventory.'}</p>
        <div class={styles['commands']}>
          <Show when={props.gift.isInRoom}>
            <PushButton onPress={store}>Put in inventory</PushButton>
          </Show>
          <Show when={owned()}>
            {(furniture) => (
              <PushButton
                onPress={() => {
                  props.building.carryFromInventory(furniture());
                  props.onClose();
                }}
              >
                Place in room
              </PushButton>
            )}
          </Show>
          <Show when={props.gift.senderName}>
            {(senderName) => <PushButton onPress={() => giveBack(senderName())}>Give one back</PushButton>}
          </Show>
          <PushButton onPress={props.onClose}>{props.gift.isInRoom ? 'Leave it here' : 'Close'}</PushButton>
        </div>
      </div>
    </Panel>
  );
};
