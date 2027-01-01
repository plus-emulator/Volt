import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import { isUprightPhone } from '../is-phone.ts';
import type { HotelControls } from './hotel-interface.tsx';

const ProfilePanel = lazy(() => import('../profile-panel/profile-panel.tsx'), { export: 'ProfilePanel' });

export const OpenProfile = (props: HotelControls) => {
  const browseRooms = (query: string): void => {
    if (isUprightPhone()) props.profile.close();
    props.navigation.browsing.browse(query);
  };
  const shown = followSource(props.profile.profile, (profile) => profile.shown);
  return (
    <LoadedPanel when={shown()}>
      {(profile) => (
        <ProfilePanel
          shown={profile()}
          people={props}
          onBrowseRooms={browseRooms}
          onEnterRoom={props.navigation.enterRoom}
        />
      )}
    </LoadedPanel>
  );
};
