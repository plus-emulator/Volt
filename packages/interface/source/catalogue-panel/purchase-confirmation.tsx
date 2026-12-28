import { PushButton } from '../push-button/push-button.tsx';

interface PurchaseConfirmationProps {
  readonly isBuying: boolean;
  readonly onCancel: () => void;
  readonly onConfirm: () => void;
}

export const PurchaseConfirmation = (props: PurchaseConfirmationProps) => (
  <>
    <PushButton isDisabled={props.isBuying} onPress={props.onCancel}>
      Cancel
    </PushButton>
    <PushButton isDisabled={props.isBuying} onPress={props.onConfirm}>
      Confirm
    </PushButton>
  </>
);
