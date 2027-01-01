import { Loading, Show, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { GiftContent } from '../opened-furniture.ts';
import { PainterProvider } from '../painters.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './gift-panel.module.css';

interface GiftCardProps {
  readonly gift: GiftContent;
}

export const GiftCard = (props: GiftCardProps) => {
  const text = useWindowTexts();
  const { loadCompanionHead } = useContext(PainterProvider);
  return (
    <div class={styles['card']} data-from-staff={props.gift.isFromStaff ? '' : undefined}>
      <div class={styles['giver']}>
        <Show when={props.gift.isFromStaff}>
          <span class={styles['staff']}>
            <ArtIcon name="gift-staff" title="" />
          </span>
        </Show>
        <Show
          when={props.gift.senderName && props.gift.senderFigure}
          fallback={
            <Show when={!props.gift.isFromStaff}>
              <ArtIcon name="gift-stranger" title="" />
            </Show>
          }
        >
          {(figure) => (
            <Loading>
              <FigureImage avatar={{ figure: figure(), kind: 'player' }} loadFigureImage={loadCompanionHead} />
            </Loading>
          )}
        </Show>
      </div>
      <p class={styles['message']}>{props.gift.message}</p>
      <Show when={props.gift.senderName}>
        {(name) => <i class={styles['sender']}>{text('widget.furni.present.message_from', { name: name() })}</i>}
      </Show>
    </div>
  );
};
