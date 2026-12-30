import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './navigator-alert.module.css';

interface NavigatorAlertProps {
  readonly title: string;
  readonly text: string;
  readonly offer?: string | undefined;
  readonly onOpenOffer?: () => void;
  readonly onClose: () => void;
}

const ALERT_RULES: WindowRules = { size: [193, 157] };
const OFFER_RULES: WindowRules = { size: [224, 182] };

export const NavigatorAlert = (props: NavigatorAlertProps) => {
  loadPanelArt('navigator');
  const readText = useWindowTexts();
  return (
    <div class={styles['place']} data-has-offer={props.offer ? '' : undefined}>
      <Panel title={props.title} rules={props.offer ? OFFER_RULES : ALERT_RULES} onClose={props.onClose}>
        <div class={styles['alert']} role="alert">
          <p class={styles['text']}>{props.text}</p>
          <Show when={props.offer}>
            <button
              class={styles['offer']}
              type="button"
              onClick={() => {
                props.onClose();
                props.onOpenOffer?.();
              }}
            >
              <ArtIcon name="room-limit-club" title="" />
              <span class={styles['offerText']}>{props.offer}</span>
            </button>
          </Show>
          <div class={styles['answer']}>
            <PushButton onPress={props.onClose}>{readText('generic.ok')}</PushButton>
          </div>
        </div>
      </Panel>
    </div>
  );
};
