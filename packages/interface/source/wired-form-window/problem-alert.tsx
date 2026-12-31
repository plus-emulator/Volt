import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ProblemAlertProps {
  readonly text: string;
  readonly onClose: () => void;
}

export const ProblemAlert = (props: ProblemAlertProps) => {
  const readText = useWindowTexts();
  return (
    <ModalCard title={readText('wiredfurni.error.title')} text={props.text} onClose={props.onClose}>
      {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
    </ModalCard>
  );
};
