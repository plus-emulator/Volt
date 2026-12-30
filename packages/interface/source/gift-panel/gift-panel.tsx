import type { GiftContent } from '@volt/world';
import { Loading, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { GiftAdvice } from './gift-advice.tsx';
import styles from './gift-panel.module.css';

interface GiftPanelProps {
  readonly gift: GiftContent;
  readonly controls: ContentsControls;
}

const GIFT_RULES: WindowRules = { size: [334, 'auto'], place: 'center', margins: [36, 3, 3], dragArea: 'window' };

export const GiftPanel = (props: GiftPanelProps) => {
  loadPanelArt('furniture-warnings');
  const text = useWindowTexts();
  return (
    <Panel
      title={
        props.gift.senderName
          ? text('widget.furni.present.window.title_from', { name: props.gift.senderName })
          : text('widget.furni.present.window.title')
      }
      rules={GIFT_RULES}
      onClose={props.controls.contents.close}
    >
      <div class={styles['gift']}>
        <GiftAdvice isFromStaff={props.gift.isFromStaff} senderName={props.gift.senderName} />
        <div class={styles['card']}>
          <Show when={props.gift.senderFigure}>
            {(figure) => (
              <Loading>
                <FigureImage avatar={{ figure: figure(), kind: 'player' }} />
              </Loading>
            )}
          </Show>
          <p class={styles['message']}>{props.gift.message}</p>
          <Show when={props.gift.senderName}>
            {(name) => <i class={styles['sender']}>{text('widget.furni.present.message_from', { name: name() })}</i>}
          </Show>
        </div>
        <Show when={props.gift.canOpen}>
          <LookButton
            look="thick"
            isMainAction
            onPress={() => props.controls.openGift(props.gift.furnitureId, props.gift.senderName)}
          >
            {text('widget.furni.present.open_gift')}
          </LookButton>
          <Show when={props.gift.senderName}>
            {(name) => (
              <PushButton onPress={() => props.controls.giveBack(name())}>
                {text('widget.furni.present.give_gift', { name: name() })}
              </PushButton>
            )}
          </Show>
        </Show>
      </div>
    </Panel>
  );
};
