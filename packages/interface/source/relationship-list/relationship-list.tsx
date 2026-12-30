import { RELATIONSHIPS } from '@volt/world';
import { For, Show } from 'solid-js';
import type { ProfileControls } from '../profile-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { followRelationships } from './follow-relationships.ts';
import styles from './relationship-list.module.css';
import { RELATIONSHIP_TEXT_NAMES } from './relationship-text-names.ts';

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
        <For each={inOrder()} keyed={({ relationship }) => relationship}>
          {(entry) => (
            <li class={styles['relationship']}>
              <RelationshipIcon relationship={entry().relationship} />
              <button class={styles['friend']} type="button" onClick={() => props.controls.open(entry().friendId)}>
                {entry().friendName}
              </button>
              <Show when={entry().friendCount > 1}>
                <span>
                  {readText(`infostand.relstatus.${RELATIONSHIP_TEXT_NAMES[entry().relationship]}.others`, {
                    amount: entry().friendCount - 1,
                  })}
                </span>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
