import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-offer.module.css';

export const ClubOffer = (props: { readonly onOpen: () => void }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['offer']}>
      <span class={styles['mark']}>
        <ArtIcon name="room-limit-club" title="" />
      </span>
      <span class={styles['text']}>{readText('navigator.createroom.vippromo.text')}</span>
      <button class={styles['link']} type="button" onClick={() => props.onOpen()}>
        {readText('navigator.createroom.vippromo.link')}
      </button>
    </div>
  );
};
