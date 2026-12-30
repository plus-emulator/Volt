import { RELATIONSHIPS } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followRelationships } from './follow-relationships.ts';
import styles from './relationship-list.module.css';

const TEXT_NAMES = { none: '', heart: 'heart', smile: 'smile', skull: 'bobba' };

interface RelationshipListProps {
  readonly accountId: number;
  readonly controls: ProfileControls;
}

export const RelationshipList = (props: RelationshipListProps) => {
  const readText = useWindowTexts();
  const relationships = followRelationships(props.controls, () => props.accountId);
  const inOrder = () =>
    RELATIONSHIPS.flatMap((name) => relationships().filter(({ relationship }) => relationship === name));
  return (
    <Show when={relationships().length > 0}>
      <ul class={styles['relationships']}>
        <For each={inOrder()}>
          {({ friendCount, friendId, friendName, relationship }) => (
            <li class={styles['relationship']}>
              <RelationshipIcon relationship={relationship} />
              <button class={styles['friend']} type="button" onClick={() => props.controls.open(friendId)}>
                {friendName}
              </button>
              <Show when={friendCount > 1}>
                <span>
                  {readText(`infostand.relstatus.${TEXT_NAMES[relationship]}.others`, { amount: friendCount - 1 })}
                </span>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
