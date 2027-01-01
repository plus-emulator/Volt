import { For } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuCells } from '../avatar-menu/menu-group.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { RelationshipIcon } from '../relationship-icon/relationship-icon.tsx';
import { SHOWN_RELATIONSHIPS } from '../relationship-list/relationship-text-names.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface RelationshipButtonsProps {
  readonly friendId: number;
  readonly controls: FriendsControls;
}

export const RelationshipButtons = (props: RelationshipButtonsProps) => {
  const readText = useWindowTexts();
  return (
    <>
      <MenuCells>
        <For each={SHOWN_RELATIONSHIPS}>
          {(relationship) => (
            <MenuCommand
              label={relationship}
              onPress={() => props.controls.commands.changeRelationship(props.friendId, relationship)}
            >
              <RelationshipIcon relationship={relationship} />
            </MenuCommand>
          )}
        </For>
      </MenuCells>
      <MenuCommand onPress={() => props.controls.commands.changeRelationship(props.friendId, 'none')}>
        {readText('avatar.widget.clear_relationship')}
      </MenuCommand>
    </>
  );
};
