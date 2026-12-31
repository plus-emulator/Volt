import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-interface/hotel-interface.tsx';
import { ClubRequiredWindow } from './club-required-window.tsx';
import { GroupPanel } from './group-panel.tsx';

export const GroupWindows = (props: HotelControls) => {
  const details = followSource(props.groups.openGroup, (openGroup) => openGroup.details);
  const clubNeed = followSource(props.groups.openGroup, (openGroup) => openGroup.clubNeed);
  return (
    <>
      <Show when={details()}>
        {(shown) => (
          <GroupPanel
            details={shown()}
            controls={props.groups}
            player={props.player}
            friends={props.friends.friends}
            onEnterRoom={props.navigation.enterRoom}
            onOpenProfile={props.profile.open}
          />
        )}
      </Show>
      <Show when={clubNeed()}>{(action) => <ClubRequiredWindow action={action()} controls={props} />}</Show>
    </>
  );
};
