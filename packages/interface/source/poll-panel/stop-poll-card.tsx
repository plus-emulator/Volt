import { Portal } from '@solidjs/web';
import { LookButton } from '../look-button/look-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './stop-poll-card.module.css';

interface StopPollCardProps {
  readonly onStop: () => void;
  readonly onClose: () => void;
}

export const StopPollCard = (props: StopPollCardProps) => {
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
              <LookButton look="plain" onPress={close}>
                {readText('generic.cancel')}
              </LookButton>
              <LookButton
                look="plain"
                isMainAction
                onPress={() => {
                  close();
                  props.onStop();
                }}
              >
                {readText('generic.ok')}
              </LookButton>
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
