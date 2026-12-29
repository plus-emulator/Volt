import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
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
        <ConfirmationCard
          question={props.question}
          consequence={props.consequence}
          confirmTitle={props.title}
          onConfirm={props.onConfirm}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </>
  );
};
