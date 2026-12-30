import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { LinkControls } from '../link-controls.ts';
import styles from './club-gift-card.module.css';

interface ClubGiftCardProps {
  readonly links: LinkControls;
  readonly onPutOff: () => void;
  readonly onClose: () => void;
}

const CLUB_GIFTS_LINK = 'catalog/open/club_gifts';

export const ClubGiftCard = (props: ClubGiftCardProps) => (
  <section class={styles['card']} aria-label="Club gift">
    <ArtIcon name="club" title="" />
    <p class={styles['text']}>A club gift is waiting for you. Choose the one you like!</p>
    <div class={styles['commands']}>
      <button class={styles['later']} type="button" onClick={() => props.onPutOff()}>
        Later
      </button>
      <button
        class={styles['choose']}
        type="button"
        onClick={() => {
          props.links.follow(CLUB_GIFTS_LINK);
          props.onClose();
        }}
      >
        See the gifts
      </button>
    </div>
  </section>
);
