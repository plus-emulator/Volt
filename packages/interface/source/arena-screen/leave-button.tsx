import { createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import styles from './leave-button.module.css';

export const LeaveButton = (props: { readonly onLeave: () => void }) => {
  const [isAsking, setIsAsking] = createSignal(false);
  return (
    <>
      <button
        class={styles['leave']}
        type="button"
        aria-label="Leave the game"
        title="Leave the game"
        onClick={() => setIsAsking(true)}
      />
      <Show when={isAsking()}>
        <ConfirmationCard
          question="Leave the game?"
          consequence="You get no score for this game, and you may have to wait a few minutes before the next one."
          confirmTitle="Leave the game"
          onConfirm={props.onLeave}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </>
  );
};
