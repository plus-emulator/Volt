import type { GiftContent } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ContentsControls } from '../contents-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './gift-panel.module.css';

interface GiftPanelProps {
  readonly gift: GiftContent;
  readonly controls: ContentsControls;
  readonly loadFigureImage: RoomView['loadFigureImage'];
}

export const GiftPanel = (props: GiftPanelProps) => {
  loadPanelArt('furniture-warnings');
  return (
    <Panel
      title={props.gift.senderName ? `A gift from ${props.gift.senderName}` : 'A gift'}
      onClose={props.controls.contents.close}
    >
      <div class={styles['gift']}>
        <p class={styles['advice']} data-from-staff={props.gift.isFromStaff ? '' : undefined}>
          <Show when={!props.gift.isFromStaff}>
            <ArtIcon name="gift-warning" title="" />
          </Show>
          {props.gift.isFromStaff
            ? 'This gift comes from the hotel staff.'
            : 'Never visit a website that a gift message links to. It may steal your account.'}
        </p>
        <div class={styles['card']}>
          <Show when={props.gift.senderFigure}>
            {(figure) => (
              <Loading>
                <FigureImage avatar={{ figure: figure(), kind: 'player' }} loadFigureImage={props.loadFigureImage} />
              </Loading>
            )}
          </Show>
          <p class={styles['message']}>{props.gift.message}</p>
          <Show when={props.gift.senderName}>{(name) => <i class={styles['sender']}>- {name()}</i>}</Show>
        </div>
        <Show when={props.gift.canOpen}>
          <PushButton
            isMainAction
            onPress={() => props.controls.openGift(props.gift.furnitureId, props.gift.senderName)}
          >
            Open the gift
          </PushButton>
        </Show>
      </div>
    </Panel>
  );
};
