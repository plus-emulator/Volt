import { RELATIONSHIPS } from '@volt/world';
import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { followSource } from '../follow-source.ts';
import type { FriendsControls } from '../friends-controls.ts';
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
      <MenuGroup>
        <For each={CHOOSABLE_RELATIONSHIPS}>
          {(relationship) => (
            <MenuCommand
              label={relationship}
              isPressed={chosen() === relationship}
              onPress={() => props.controls.changeRelationship(props.friendId, relationship)}
            >
              <RelationshipIcon relationship={relationship} />
            </MenuCommand>
          )}
        </For>
      </MenuGroup>
      <MenuCommand onPress={() => props.controls.changeRelationship(props.friendId, 'none')}>
        Clear relationship
      </MenuCommand>
    </>
  );
};
