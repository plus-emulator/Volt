import { LONGEST_GIFT_MESSAGE, type Player } from '@volt/world';
import { Show, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import { LoadedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { Gift } from './create-gift.ts';
import styles from './gift-order-panel.module.css';

const HIDDEN_SENDER_PERMISSION = 'catalog.gift.staff';

interface GiftMessageProps {
  readonly gift: Gift;
  readonly player: Player;
  readonly setMessageField: (field: HTMLTextAreaElement) => void;
}

export const GiftMessage = (props: GiftMessageProps) => {
  const readText = useWindowTexts();
  const { loadBotImage } = useContext(PainterProvider);
  const ownDetails = followSource(props.player, ({ details }) => details);
  const canHideSender = followSource(props.player, ({ permissions }) => permissions.has(HIDDEN_SENDER_PERMISSION));
  return (
    <>
      <div class={styles['card']} />
      <textarea
        ref={props.setMessageField}
        class={styles['message']}
        aria-label="Message"
        placeholder={readText('catalog.gift_wrapping_new.message_hint')}
        maxlength={LONGEST_GIFT_MESSAGE}
        value={props.gift.message()}
        onInput={(event) => props.gift.setMessage(event.currentTarget.value)}
      />
      <Show
        when={props.gift.isSenderShown() && ownDetails()}
        fallback={
          <span class={styles['sender']}>
            <ArtIcon name="gift-stranger" title="" />
          </span>
        }
      >
        {(shownDetails) => (
          <>
            <span class={styles['sender']}>
              <LoadedImage source={shownDetails().figure} load={(figure) => loadBotImage(figure, 'waving')} />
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
