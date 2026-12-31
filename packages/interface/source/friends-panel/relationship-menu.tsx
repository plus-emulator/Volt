import { type Friend, type Relationship, RELATIONSHIPS } from '@volt/world';
import { createSignal, createUniqueId, For, Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { RELATIONSHIP_SIGNS } from '../relationship-signs.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
  const readText = useWindowTexts();
  const [corner, setCorner] = createSignal({ left: 0, top: 0 });
  return (
    <>
      <button
        class={styles['opener']}
        type="button"
        title={readText('friendlist.tip.relationship')}
        aria-label={`${readText('friendlist.tip.relationship')}: ${props.friend.name}`}
        popovertarget={menuId}
        onClick={({ currentTarget }) => setCorner(currentTarget.getBoundingClientRect())}
      >
        <Show when={props.friend.relationship !== 'none'}>
          <RelationshipIcon relationship={props.friend.relationship} />
        </Show>
        <ArtIcon name="friend-drop" title="" />
      </button>
      <div
        id={menuId}
        class={styles['menu']}
        style={{ '--button-left': `${corner().left}px`, '--button-top': `${corner().top}px` }}
        popover="auto"
      >
        <For each={RELATIONSHIPS}>
          {(relationship) => (
            <ArtButton
              icon={`relationship-${relationship}`}
              title={RELATIONSHIP_SIGNS[relationship]}
              label={CHOICE_LABELS[relationship]}
              tip=""
              closedMenuId={menuId}
              onPress={() => props.onChoose(relationship)}
            />
          )}
        </For>
      </div>
    </>
  );
};
