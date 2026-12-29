import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RemovableList } from './removable-list.tsx';
import styles from './room-panel.module.css';

interface RightsHoldersProps {
  readonly controls: OwnershipControls;
}

export const RightsHolders = (props: RightsHoldersProps) => {
  const [isAsking, setIsAsking] = createSignal(false);
  const players = followSource(props.controls.ownership, ({ rightsHolders }) => rightsHolders);
  const removeAll = (): void => {
    setIsAsking(false);
    props.controls.removeAllRights();
  };

  onSettled(props.controls.requestRightsHolders);

  return (
    <>
      <div class={styles['list']}>
        <RemovableList
          entries={players()}
          emptyText="Nobody has rights here. Choose an avatar in the room to give rights."
          buttonTitle="Remove"
          onRemove={({ id }) => props.controls.removeRights(id)}
        />
      </div>
      <Show when={players().length > 0}>
        <div class={styles['buttons']}>
          <Show
            when={isAsking()}
            fallback={<PushButton onPress={() => setIsAsking(true)}>Remove all rights</PushButton>}
          >
            <span class={styles['question']}>Remove the rights of every player on this list?</span>
            <PushButton onPress={() => setIsAsking(false)}>Cancel</PushButton>
            <PushButton onPress={removeAll}>Remove all</PushButton>
          </Show>
        </div>
      </Show>
    </>
  );
};
