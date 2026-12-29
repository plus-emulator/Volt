import type { Friends } from '@volt/world';
import { onSettled, Show } from 'solid-js';
import { ConfirmedButton } from '../confirmed-button/confirmed-button.tsx';
import { followSource } from '../follow-source.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { RemovableList } from './removable-list.tsx';
import { RightsForFriend } from './rights-for-friend.tsx';
import styles from './room-panel.module.css';

interface RightsHoldersProps {
  readonly controls: OwnershipControls;
  readonly friends: Friends;
}

export const RightsHolders = (props: RightsHoldersProps) => {
  const players = followSource(props.controls.ownership, ({ rightsHolders }) => rightsHolders);

  onSettled(props.controls.requestRightsHolders);

  return (
    <>
      <RightsForFriend controls={props.controls} friends={props.friends} />
      <div class={styles['list']}>
        <RemovableList
          entries={players()}
          emptyText="Nobody has rights here. Choose a friend above, or an avatar in the room."
          buttonTitle="Remove"
          onRemove={({ id }) => props.controls.removeRights(id)}
        />
      </div>
      <Show when={players().length > 0}>
        <div class={styles['buttons']}>
          <ConfirmedButton
            title="Remove all rights"
            question="Remove all rights?"
            consequence="Every player on this list loses their rights in this room."
            onConfirm={props.controls.removeAllRights}
          />
        </div>
      </Show>
    </>
  );
};
