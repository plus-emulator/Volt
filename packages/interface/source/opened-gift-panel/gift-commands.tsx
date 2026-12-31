import { Loading, onSettled, Show, useContext } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { PainterProvider } from '../painters.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { OpenedGiftPanelProps } from './opened-gift-panel.tsx';
import styles from './opened-gift-panel.module.css';

const GiveBack = (props: OpenedGiftPanelProps) => {
  const text = useWindowTexts();
  const { loadCompanionHead } = useContext(PainterProvider);
  const giveBack = (senderName: string): void => {
    props.onGiveBack(senderName);
    props.onClose();
  };
  return (
    <Show when={props.gift.senderName}>
      {(senderName) => (
        <div class={styles['giving']}>
          <Show when={props.gift.senderFigure}>
            {(figure) => (
              <div class={styles['sender']}>
                <Loading>
                  <FigureImage avatar={{ figure: figure(), kind: 'player' }} loadFigureImage={loadCompanionHead} />
                </Loading>
              </div>
            )}
          </Show>
          <LookButton look="thick" isMainAction onPress={() => giveBack(senderName())}>
            {text('widget.furni.present.give_gift', { name: senderName() })}
          </LookButton>
        </div>
      )}
    </Show>
  );
};

interface GiftCommandsProps extends OpenedGiftPanelProps {
  readonly isPlaceable: boolean;
}

const PlacingCommands = (props: OpenedGiftPanelProps) => {
  const text = useWindowTexts();
  const owned = followSource(props.building.inventory, ({ furniture }) => furniture?.get(props.gift.furnitureId));
  const store = (): void => {
    props.building.pickUp({ kind: props.gift.product.kind, id: props.gift.furnitureId });
    props.onClose();
  };
  onSettled(() => {
    if (!props.building.inventory.furniture) props.building.requestInventory();
  });
  return (
    <div class={styles['commands']}>
      <Show when={props.gift.isInRoom}>
        <LookButton look="thick" onPress={props.onClose}>
          {text('widget.furni.present.keep_in_room')}
        </LookButton>
        <PushButton onPress={store}>{text('widget.furni.present.put_in_inventory')}</PushButton>
      </Show>
      <Show when={!props.gift.isInRoom && owned()}>
        {(furniture) => (
          <LookButton
            look="thick"
            onPress={() => {
              props.building.carryFromInventory(furniture());
              props.onClose();
            }}
          >
            {text('widget.furni.present.place_in_room')}
          </LookButton>
        )}
      </Show>
      <Show when={!props.gift.isInRoom}>
        <PushButton onPress={props.onClose}>{text('widget.furni.present.put_in_inventory')}</PushButton>
      </Show>
    </div>
  );
};

export const GiftCommands = (props: GiftCommandsProps) => (
  <>
    <Show when={props.isPlaceable}>
      <PlacingCommands {...props} />
    </Show>
    <GiveBack {...props} />
  </>
);
