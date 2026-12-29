import type { Avatar } from '@volt/world';
import { Show } from 'solid-js';
import { AvatarCard } from '../avatar-card/avatar-card.tsx';
import { OwnAvatarMenu } from '../own-avatar-menu/own-avatar-menu.tsx';
import { PlayerMenu } from '../player-menu/player-menu.tsx';
import type { RoomControls } from '../room-controls.ts';

interface SelectedPlayerProps {
  readonly target: Avatar;
  readonly controls: RoomControls;
}

export const SelectedPlayer = (props: SelectedPlayerProps) => {
  const { companions, player, selection, view } = props.controls;
  const isOwnAvatar = () => props.target.accountId === player.details?.id;
  return (
    <>
      <AvatarCard
        target={props.target}
        isOwnAvatar={isOwnAvatar()}
        people={props.controls}
        loadFigureImage={view.loadFigureImage}
        onClose={selection.deselect}
      />
      <Show
        when={isOwnAvatar()}
        fallback={<PlayerMenu target={props.target} people={props.controls} followAvatar={view.followAvatar} />}
      >
        <OwnAvatarMenu
          target={props.target}
          people={props.controls}
          building={props.controls.building}
          selection={selection}
          care={companions.commands.care}
          followAvatar={view.followAvatar}
        />
      </Show>
    </>
  );
};
