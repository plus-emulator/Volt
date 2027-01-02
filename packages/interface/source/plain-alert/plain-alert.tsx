import { Portal } from '@solidjs/web';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface PlainAlertProps {
  readonly title?: string;
  readonly text: string;
  readonly look?: 'alert';
  readonly onConfirm?: () => void;
  readonly onClose: () => void;
}

export const PlainAlert = (props: PlainAlertProps) => {
  const readText = useWindowTexts();
  return (
    <Portal>
      <ModalCard
        look={props.look}
        title={props.title ?? readText('generic.alert.title')}
        text={props.text}
        onClose={props.onClose}
      >
        {(close) => (
          <PushButton
            onPress={() => {
              close();
              props.onConfirm?.();
            }}
          >
            {readText('generic.ok')}
          </PushButton>
        )}
      </ModalCard>
    </Portal>
  );
};
