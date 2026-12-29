import { Portal } from '@solidjs/web';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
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
          <LinkButton onPress={close}>Cancel</LinkButton>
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
