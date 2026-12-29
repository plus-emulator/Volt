import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const ProfilePanel = lazy(() => import('../profile-panel/profile-panel.tsx'), { export: 'ProfilePanel' });

export const OpenProfile = (props: HotelControls) => {
  const browseRooms = (query: string): void => {
    props.profile.profile.close();
    props.navigation.browseRooms(query);
  };
  const shown = followSource(props.profile.profile, (profile) => profile.shown);
  return (
    <LoadedPanel>
      <Show when={shown()}>
        {(profile) => (
          <ProfilePanel
            shown={profile()}
            people={props}
            view={props.view}
            onBrowseRooms={browseRooms}
            onEnterRoom={props.navigation.enterRoom}
          />
        )}
      </Show>
    </LoadedPanel>
  );
};
