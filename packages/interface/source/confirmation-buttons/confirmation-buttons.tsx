import { Show } from 'solid-js';
import type { Confirmation } from '../create-confirmation.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface ConfirmationButtonsProps {
  readonly title: string;
  readonly confirmation: Pick<Confirmation, 'stage' | 'cancel'>;
  readonly canStart?: boolean;
  readonly onStart: () => void;
  readonly onConfirm: () => void;
}

export const ConfirmationButtons = (props: ConfirmationButtonsProps) => {
  const readText = useWindowTexts();
  const isWaiting = () => props.confirmation.stage() === 'waiting';
  return (
    <Show
      when={props.confirmation.stage() === 'choosing'}
      fallback={
        <>
          <PushButton isDisabled={isWaiting()} onPress={props.confirmation.cancel}>
            {readText('generic.cancel')}
          </PushButton>
          <PushButton isMainAction isDisabled={isWaiting()} onPress={props.onConfirm}>
            {readText('generic.confirm')}
          </PushButton>
        </>
      }
    >
      <PushButton isMainAction isDisabled={props.canStart === false} onPress={props.onStart}>
        {props.title}
      </PushButton>
    </Show>
  );
};
