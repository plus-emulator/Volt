import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { OpenedGiftPanelProps } from './opened-gift-panel.tsx';
import styles from './opened-gift-panel.module.css';

export const GiftCommands = (props: OpenedGiftPanelProps) => {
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
    <>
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
        <PushButton onPress={props.onClose}>{props.gift.isInRoom ? 'Leave it here' : 'Close'}</PushButton>
      </div>
      <Show when={props.gift.senderName}>
        {(senderName) => (
          <div class={styles['giving']}>
            <PushButton isMainAction onPress={() => giveBack(senderName())}>
              Give one back to {senderName()}
            </PushButton>
          </div>
        )}
      </Show>
    </>
  );
};
