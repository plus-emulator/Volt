import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface HelpAlertProps {
  readonly text: string;
  readonly onClose: () => void;
}

export const HelpAlert = (props: HelpAlertProps) => {
  const text = useWindowTexts();
  return (
    <ModalCard look="alert" title={text('generic.alert.title')} text={props.text} onClose={props.onClose}>
      {(close) => <PushButton onPress={close}>{text('alert.close.button')}</PushButton>}
    </ModalCard>
  );
};
