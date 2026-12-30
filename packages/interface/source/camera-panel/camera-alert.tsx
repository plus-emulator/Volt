import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface CameraAlertProps {
  readonly title: string;
  readonly text: string;
  readonly onClose: () => void;
}

export const CameraAlert = (props: CameraAlertProps) => {
  const readText = useWindowTexts();
  return (
    <ModalCard look="alert" title={props.title} text={props.text} onClose={props.onClose}>
      {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
    </ModalCard>
  );
};
