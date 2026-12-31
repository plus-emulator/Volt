import type { OfferDescription } from '../catalogue-controls.ts';
import type { Confirmation } from '../create-confirmation.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-gift-confirmation.module.css';

interface ClubGiftConfirmationProps {
  readonly confirmation: Pick<Confirmation, 'stage' | 'cancel'>;
  readonly description: OfferDescription;
  readonly onConfirm: () => void;
}

export const ClubGiftConfirmation = (props: ClubGiftConfirmationProps) => {
  const readText = useWindowTexts();
  const isWaiting = () => props.confirmation.stage() === 'waiting';
  return (
    <ModalCard
      title={readText('catalog.club_gift.confirm')}
      look="choice"
      isLocked={isWaiting()}
      field={() => (
        <div class={styles['gift']}>
          <span class={styles['picture']}>
            <img src={props.description.iconUrl} alt="" />
          </span>
          {props.description.title}
        </div>
      )}
      onClose={() => {
        if (!isWaiting()) props.confirmation.cancel();
      }}
    >
      {(close) => (
        <>
          <PushButton isDisabled={isWaiting()} onPress={props.onConfirm}>
            {readText('catalog.club_gift.select')}
          </PushButton>
          <PushButton isDisabled={isWaiting()} onPress={close}>
            {readText('generic.cancel')}
          </PushButton>
        </>
      )}
    </ModalCard>
  );
};
