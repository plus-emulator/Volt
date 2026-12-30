import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface ConnectionAlertProps {
  readonly title: string;
  readonly explanation: string;
  readonly onClose: () => void;
}

export const ConnectionAlert = (props: ConnectionAlertProps) => (
  <ModalCard title={props.title} text={props.explanation} onClose={props.onClose}>
    {(close) => <PushButton onPress={close}>OK</PushButton>}
  </ModalCard>
);
