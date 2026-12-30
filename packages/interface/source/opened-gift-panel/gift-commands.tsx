import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { OpenedGiftPanelProps } from './opened-gift-panel.tsx';
import styles from './opened-gift-panel.module.css';

export const GiftCommands = (props: OpenedGiftPanelProps) => {
  const text = useWindowTexts();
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
          <PushButton onPress={props.onClose}>{text('widget.furni.present.keep_in_room')}</PushButton>
          <PushButton onPress={store}>{text('widget.furni.present.put_in_inventory')}</PushButton>
        </Show>
        <Show when={!props.gift.isInRoom && owned()}>
          {(furniture) => (
            <PushButton
              onPress={() => {
                props.building.carryFromInventory(furniture());
                props.onClose();
              }}
            >
              {text('widget.furni.present.place_in_room')}
            </PushButton>
          )}
        </Show>
        <Show when={!props.gift.isInRoom}>
          <PushButton onPress={props.onClose}>{text('widget.furni.present.put_in_inventory')}</PushButton>
        </Show>
      </div>
      <Show when={props.gift.senderName}>
        {(senderName) => (
          <div class={styles['giving']}>
            <PushButton isMainAction onPress={() => giveBack(senderName())}>
              {text('widget.furni.present.give_gift', { name: senderName() })}
            </PushButton>
          </div>
        )}
      </Show>
    </>
  );
};
