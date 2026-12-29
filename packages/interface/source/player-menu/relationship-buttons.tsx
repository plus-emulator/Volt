import { RELATIONSHIPS } from '@volt/world';
import { For } from 'solid-js';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';

interface RelationshipButtonsProps {
  readonly friendId: number;
  readonly controls: FriendsControls;
}

const CHOOSABLE_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const RelationshipButtons = (props: RelationshipButtonsProps) => {
  const chosen = followSource(
    props.controls.friends,
    ({ friendsById }) => friendsById.get(props.friendId)?.relationship ?? 'none',
  );
  return (
    <>
      <MenuGroup look="icons">
        <For each={CHOOSABLE_RELATIONSHIPS}>
          {(relationship) => (
            <PushButton
              label={relationship}
              isPressed={chosen() === relationship}
              onPress={() => props.controls.changeRelationship(props.friendId, relationship)}
            >
              <RelationshipIcon relationship={relationship} />
            </PushButton>
          )}
        </For>
      </MenuGroup>
      <PushButton
        isDisabled={chosen() === 'none'}
        onPress={() => props.controls.changeRelationship(props.friendId, 'none')}
      >
        Clear relationship
      </PushButton>
    </>
  );
};
