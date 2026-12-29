import { Portal } from '@solidjs/web';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface ConfirmationCardProps {
  readonly question: string;
  readonly consequence: string;
  readonly confirmTitle: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const ConfirmationCard = (props: ConfirmationCardProps) => (
  <Portal>
    <DialogCard title={props.question} text={props.consequence} onClose={props.onClose}>
      {(close) => (
        <>
          <PushButton onPress={close}>Cancel</PushButton>
          <PushButton
            onPress={() => {
              close();
              props.onConfirm();
            }}
          >
            {props.confirmTitle}
          </PushButton>
        </>
      )}
    </DialogCard>
  </Portal>
);
