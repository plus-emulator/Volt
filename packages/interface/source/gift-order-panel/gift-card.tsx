import { LONGEST_GIFT_MESSAGE, type Player } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { Gift } from './create-gift.ts';
import styles from './gift-order-panel.module.css';

const HIDDEN_SENDER_PERMISSION = 'catalog.gift.staff';

interface GiftCardProps {
  readonly gift: Gift;
  readonly player: Player;
}

export const GiftCard = (props: GiftCardProps) => {
  const readText = useWindowTexts();
  const ownDetails = followSource(props.player, ({ details }) => details);
  const canHideSender = followSource(props.player, ({ permissions }) => permissions.has(HIDDEN_SENDER_PERMISSION));
  return (
    <>
      <div class={styles['card']} />
      <textarea
        class={styles['message']}
        aria-label="Message"
        placeholder={readText('catalog.gift_wrapping_new.message_hint')}
        maxlength={LONGEST_GIFT_MESSAGE}
        value={props.gift.message()}
        onInput={(event) => props.gift.setMessage(event.currentTarget.value)}
      />
      <Show when={props.gift.isSenderShown() && ownDetails()}>
        {(shownDetails) => (
          <>
            <span class={styles['sender']}>
              <FigureImage avatar={{ figure: shownDetails().figure, kind: 'player' }} />
            </span>
            <span class={styles['from']}>
              {readText('catalog.gift_wrapping_new.message_from', { name: shownDetails().name })}
            </span>
          </>
        )}
      </Show>
      <Show when={canHideSender()}>
        <span class={styles['face']}>
          <CheckField
            title={readText('catalog.gift_wrapping.show_face.title')}
            isChecked={props.gift.isSenderShown()}
            onChange={props.gift.showSender}
          />
        </span>
      </Show>
    </>
  );
};
