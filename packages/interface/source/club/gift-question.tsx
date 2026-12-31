import { Portal } from '@solidjs/web';
import { Show } from 'solid-js';
import type { OfferDescription } from '../catalogue-controls.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-question.module.css';

interface GiftQuestionProps {
  readonly gift: OfferDescription;
  readonly confirmation: Confirmation;
  readonly onConfirm: () => void;
}

const GIFT_RULES: WindowRules = { size: [280, 'auto'], place: 'center' };

export const GiftQuestion = (props: GiftQuestionProps) => {
  const readText = useWindowTexts();
  const isWaiting = () => props.confirmation.stage() === 'waiting';
  const close = (): void => {
    if (!isWaiting()) props.confirmation.cancel();
  };
  return (
    <Portal>
      <Panel title={readText('catalog.club_gift.confirm')} rules={GIFT_RULES} onClose={close}>
        <div class={styles['gift']}>
          <span class={styles['picture']}>
            <Show when={props.gift.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" />}</Show>
          </span>
          <span>{props.gift.title}</span>
          <div class={styles['choices']}>
            <PushButton isDisabled={isWaiting()} onPress={props.onConfirm}>
              {readText('catalog.club_gift.select')}
            </PushButton>
            <PushButton isDisabled={isWaiting()} onPress={close}>
              {readText('generic.cancel')}
            </PushButton>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
