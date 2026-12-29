import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface FarewellCardProps {
  readonly farewell: string;
  readonly onClose: () => void;
}

export const FarewellCard = (props: FarewellCardProps) => (
  <DialogCard title="Thanks!" text={props.farewell || 'Thanks for your response.'} onClose={props.onClose}>
    {(close) => (
      <PushButton isMainAction onPress={close}>
        OK
      </PushButton>
    )}
  </DialogCard>
);
