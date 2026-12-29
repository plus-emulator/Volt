import { Portal } from '@solidjs/web';
import { createSignal, Show } from 'solid-js';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface ConfirmedButtonProps {
  readonly title: string;
  readonly question: string;
  readonly consequence: string;
  readonly onConfirm: () => void;
}

export const ConfirmedButton = (props: ConfirmedButtonProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <>
      <PushButton onPress={() => setIsAsking(true)}>{props.title}</PushButton>
      <Show when={isAsking()}>
        <Portal>
          <DialogCard title={props.question} text={props.consequence} onClose={() => setIsAsking(false)}>
            {(close) => (
              <>
                <PushButton onPress={close}>Cancel</PushButton>
                <PushButton
                  onPress={() => {
                    close();
                    props.onConfirm();
                  }}
                >
                  {props.title}
                </PushButton>
              </>
            )}
          </DialogCard>
        </Portal>
      </Show>
    </>
  );
};
