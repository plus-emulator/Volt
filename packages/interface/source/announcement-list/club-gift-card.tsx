import { createSignal } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { LinkControls } from '../link-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { raiseLayer } from '../panel/layers.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-gift-card.module.css';

interface ClubGiftCardProps {
  readonly links: LinkControls;
  readonly onPutOff: () => void;
  readonly onClose: () => void;
}

const CLUB_GIFTS_LINK = 'catalog/open/club_gifts';

export const ClubGiftCard = (props: ClubGiftCardProps) => {
  loadPanelArt('gift-card');
  const readText = useWindowTexts();
  const [layer, setLayer] = createSignal(0);
  return (
    <section
      class={styles['card']}
      data-part="side-card"
      style={{ 'z-index': layer() }}
      aria-label={readText('notifications.title.club_gift')}
      onPointerDown={() => setLayer(raiseLayer)}
    >
      <ArtIcon name="gift-card-club" title="" />
      <p class={styles['text']}>{readText('notifications.text.club_gift')}</p>
      <div class={styles['commands']}>
        <button class={styles['later']} type="button" onClick={() => props.onPutOff()}>
          {readText('notifications.button.later')}
        </button>
        <LookButton
          look="night"
          onPress={() => {
            props.links.follow(CLUB_GIFTS_LINK);
            props.onClose();
          }}
        >
          {readText('notifications.button.show_gift_list')}
        </LookButton>
      </div>
    </section>
  );
};
