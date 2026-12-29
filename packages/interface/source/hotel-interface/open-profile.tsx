import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const ProfilePanel = lazy(() => import('../profile-panel/profile-panel.tsx'), { export: 'ProfilePanel' });

export const OpenProfile = (props: HotelControls) => {
  const browseRooms = (ownerName: string): void => {
    props.profile.profile.close();
    props.navigation.browseRooms(`owner:${ownerName}`);
  };
  const shown = followSource(props.profile.profile, (profile) => profile.shown);
  return (
    <Loading>
      <Show when={shown()}>
        {(profile) => <ProfilePanel shown={profile()} people={props} view={props.view} onBrowseRooms={browseRooms} />}
      </Show>
    </Loading>
  );
};
