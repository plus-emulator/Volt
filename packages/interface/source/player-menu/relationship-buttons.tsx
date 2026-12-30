import { RELATIONSHIPS } from '@volt/world';
import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuCells } from '../avatar-menu/menu-group.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface RelationshipButtonsProps {
  readonly friendId: number;
  readonly controls: FriendsControls;
}

const CHOOSABLE_RELATIONSHIPS = RELATIONSHIPS.filter((relationship) => relationship !== 'none');

export const RelationshipButtons = (props: RelationshipButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <MenuCells>
        <For each={CHOOSABLE_RELATIONSHIPS}>
          {(relationship) => (
            <MenuCommand
              label={relationship}
              onPress={() => props.controls.changeRelationship(props.friendId, relationship)}
            >
              <RelationshipIcon relationship={relationship} />
            </MenuCommand>
          )}
        </For>
      </MenuCells>
      <MenuCommand onPress={() => props.controls.changeRelationship(props.friendId, 'none')}>
        {readText('avatar.widget.clear_relationship')}
      </MenuCommand>
    </>
  );
};
