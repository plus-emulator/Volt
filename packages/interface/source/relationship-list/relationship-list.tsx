import { For, Show } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { describeOthers } from './describe-others.ts';
import { followRelationships } from './follow-relationships.ts';
import styles from './relationship-list.module.css';

interface RelationshipListProps {
  readonly accountId: number;
  readonly controls: ProfileControls;
}

export const RelationshipList = (props: RelationshipListProps) => {
  const relationships = followRelationships(props.controls, () => props.accountId);
  return (
    <Show when={relationships().length > 0}>
      <ul class={styles['relationships']}>
        <For each={relationships()}>
          {({ friendCount, friendId, friendName, relationship }) => (
            <li class={styles['relationship']}>
              <RelationshipIcon relationship={relationship} />
              <button class={styles['friend']} type="button" onClick={() => props.controls.open(friendId)}>
                {friendName}
              </button>
              <span>{describeOthers(friendCount)}</span>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
