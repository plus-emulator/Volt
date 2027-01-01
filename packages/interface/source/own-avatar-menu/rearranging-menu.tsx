import { findPlayerAvatar } from '@volt/world';
import { Show } from 'solid-js';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';
import { RearrangeButton } from './rearrange-button.tsx';

export const RearrangingMenu = (props: Pick<RoomControls, 'building' | 'player' | 'room' | 'selection' | 'view'>) => {
  const ownAvatar = followSource(props.room, ({ avatars }) => findPlayerAvatar(avatars, props.player.details?.id ?? 0));
  return (
    <Show when={ownAvatar()}>
      {(avatar) => (
        <MenuFrame
          look="bare"
          label={`Commands for ${avatar().name}`}
          follow={(onMove) => props.view.followAvatar(avatar(), onMove)}
          onOpenName={undefined}
        >
          <RearrangeButton building={props.building} selection={props.selection} />
        </MenuFrame>
      )}
    </Show>
  );
};
