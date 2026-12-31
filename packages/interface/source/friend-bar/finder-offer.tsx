import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './finder-offer.module.css';

interface FinderOfferProps {
  readonly menuId: string;
  readonly onAccept: () => void;
}

export const FinderOffer = (props: FinderOfferProps) => {
  const readText = useWindowTexts();
  loadPanelArt('alert');
  const accept = (): void => {
    document.getElementById(props.menuId)?.hidePopover();
    props.onAccept();
  };
  return (
    <div class={styles['offer']}>
      <p class={styles['words']}>{readText('friend.bar.find.text')}</p>
      <PushButton onPress={accept}>{readText('friend.bar.find.button')}</PushButton>
    </div>
  );
};
