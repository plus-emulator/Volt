import { Portal } from '@solidjs/web';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './stop-poll-card.module.css';

interface StopPollCardProps {
  readonly onStop: () => void;
  readonly onClose: () => void;
}

export const StopPollCard = (props: StopPollCardProps) => {
  loadPanelArt('plain-buttons');
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        look="stop"
        canPlayOn
        title={readText('poll_cancel_confirm_title')}
        field={(close) => (
          <div class={styles['stop']}>
            <strong>{readText('poll_cancel_confirm_short')}</strong>
            <p>{readText('poll_cancel_confirm_long')}</p>
            <div>
              <PushButton onPress={close}>{readText('generic.cancel')}</PushButton>
              <PushButton
                onPress={() => {
                  close();
                  props.onStop();
                }}
              >
                {readText('generic.ok')}
              </PushButton>
            </div>
          </div>
        )}
        onClose={props.onClose}
      >
        {() => undefined}
      </ModalCard>
    </Portal>
  );
};
