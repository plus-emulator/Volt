import { findPlayerAvatar } from '@volt/world';
import { Show } from 'solid-js';
import { AvatarMenu } from '../avatar-menu/avatar-menu.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';
import { RearrangeButton } from './rearrange-button.tsx';

export const RearrangingMenu = (props: Pick<RoomControls, 'building' | 'player' | 'room' | 'selection' | 'view'>) => {
  const { player, room, view } = props;
  const ownAvatar = followSource(room, ({ avatars }) => findPlayerAvatar(avatars, player.details?.id ?? 0));
  return (
    <Show when={ownAvatar()}>
      {(avatar) => (
        <AvatarMenu isOwn avatar={avatar()} followAvatar={view.followAvatar}>
          <RearrangeButton building={props.building} selection={props.selection} />
        </AvatarMenu>
      )}
    </Show>
  );
};
