import type { Avatar } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { AvatarCard } from '../avatar-card/avatar-card.tsx';
import { MenuClosing } from '../avatar-menu/menu-command.tsx';
import { OwnAvatarMenu } from '../own-avatar-menu/own-avatar-menu.tsx';
import { PlayerMenu } from '../player-menu/player-menu.tsx';
import type { RoomControls } from '../room-controls.ts';

interface SelectedPlayerProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

export const SelectedPlayer = (props: SelectedPlayerProps) => {
  const { building, companions, player, selection, view } = props.controls;
  const [isChangingName, setChangingName] = createSignal(false);
  const isOwnAvatar = () => props.target.accountId === player.details?.id;
  return (
    <>
      <AvatarCard
        target={props.target}
        isOwnAvatar={isOwnAvatar()}
        isChangingName={isChangingName()}
        people={props.controls}
        onClose={selection.deselect}
      />
      <Show when={selection.isMenuOpen()}>
        <MenuClosing value={selection.closeMenu}>
          <Show
            when={isOwnAvatar()}
            fallback={<PlayerMenu target={props.target} people={props.controls} followAvatar={view.followAvatar} />}
          >
            <OwnAvatarMenu
              target={props.target}
              people={props.controls}
              building={building}
              selection={selection}
              care={companions.commands.care}
              followAvatar={view.followAvatar}
              onChangeName={() => setChangingName(true)}
            />
          </Show>
        </MenuClosing>
      </Show>
    </>
  );
};
