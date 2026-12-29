import { type Friend, type Relationship, RELATIONSHIPS } from '@volt/world';
import { createSignal, createUniqueId, For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';
import styles from './relationship-menu.module.css';

interface RelationshipMenuProps {
  readonly friend: Friend;
  readonly onChoose: (relationship: Relationship) => void;
}

const CHOICE_LABELS: Readonly<Record<Relationship, string>> = {
  none: 'No relationship',
  heart: 'Heart',
  smile: 'Smile',
  skull: 'Skull',
};

export const RelationshipMenu = (props: RelationshipMenuProps) => {
  const menuId = createUniqueId();
  const [corner, setCorner] = createSignal({ left: 0, bottom: 0 });
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        title="Relationship"
        aria-label={`Relationship with ${props.friend.name}`}
        popovertarget={menuId}
        onClick={({ currentTarget }) => setCorner(currentTarget.getBoundingClientRect())}
      >
        <Show when={props.friend.relationship !== 'none'}>
          <ArtIcon name={props.friend.relationship} title={RELATIONSHIP_SIGNS[props.friend.relationship]} />
        </Show>
      </button>
      <div
        id={menuId}
        class={styles['menu']}
        style={{ '--button-left': `${corner().left}px`, '--button-bottom': `${corner().bottom}px` }}
        popover="auto"
      >
        <For each={RELATIONSHIPS}>
          {(relationship) => (
            <ArtButton
              icon={relationship}
              title={RELATIONSHIP_SIGNS[relationship] || '–'}
              label={CHOICE_LABELS[relationship]}
              closedMenuId={menuId}
              onPress={() => props.onChoose(relationship)}
            />
          )}
        </For>
      </div>
    </>
  );
};
