import { createSignal, Show } from 'solid-js';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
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
        <DialogCard
          title="Leave the game?"
          text="You get no score for this game, and you may have to wait a few minutes before the next one."
          onClose={() => setIsAsking(false)}
        >
          {(close) => (
            <>
              <PushButton onPress={close}>Cancel</PushButton>
              <PushButton onPress={props.onLeave}>Leave the game</PushButton>
            </>
          )}
        </DialogCard>
      </Show>
    </>
  );
};
