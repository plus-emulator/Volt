import { findPlayerAvatar } from '@volt/world';
import { Show } from 'solid-js';
import { MenuFrame } from '../avatar-menu/menu-frame.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { RearrangeButton } from './rearrange-button.tsx';

interface RearrangingMenuProps {
  readonly controls: Pick<HotelControls, 'building' | 'player' | 'room' | 'selection' | 'view'>;
}

export const RearrangingMenu = (props: RearrangingMenuProps) => {
  const ownAvatar = followSource(props.controls.room, ({ avatars }) =>
    findPlayerAvatar(avatars, props.controls.player.details?.id ?? 0),
  );
  return (
    <Show when={ownAvatar()}>
      {(avatar) => (
        <MenuFrame
          look="bare"
          label={`Commands for ${avatar().name}`}
          follow={(onMove) => props.controls.view.followAvatar(avatar(), onMove)}
          onOpenName={undefined}
        >
          <RearrangeButton building={props.controls.building} selection={props.controls.selection} />
        </MenuFrame>
      )}
    </Show>
  );
};
