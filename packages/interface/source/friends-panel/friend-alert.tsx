import { Portal } from '@solidjs/web';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FriendAlertProps {
  readonly title: string;
  readonly text: string;
  readonly onClose: () => void;
}

export const FriendAlert = (props: FriendAlertProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard look="alert" hasPicture={false} title={props.title} text={props.text} onClose={props.onClose}>
        {(close) => <PushButton onPress={close}>{readText('alert.close.button')}</PushButton>}
      </ModalCard>
    </Portal>
  );
};
