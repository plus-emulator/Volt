import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import { isUprightPhone } from '../is-phone.ts';

const ProfilePanel = lazy(() => import('../profile-panel/profile-panel.tsx'), { export: 'ProfilePanel' });

export const OpenProfile = (props: {
  readonly controls: Pick<
    HotelControls,
    | 'badges'
    | 'friends'
    | 'groups'
    | 'links'
    | 'locateImage'
    | 'navigator'
    | 'openPanel'
    | 'player'
    | 'profile'
    | 'safety'
  >;
}) => {
  const browseRooms = (query: string): void => {
    if (isUprightPhone()) props.controls.profile.commands.close();
    props.controls.navigator.browsing.browse(query);
  };
  const shown = followSource(props.controls.profile.profile, (profile) => profile.shown);
  return (
    <LoadedPanel when={shown()}>
      {(profile) => <ProfilePanel shown={profile()} controls={props.controls} onBrowseRooms={browseRooms} />}
    </LoadedPanel>
  );
};
