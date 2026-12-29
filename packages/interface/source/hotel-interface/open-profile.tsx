import { lazy, Loading, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const ProfilePanel = lazy(() => import('../profile-panel/profile-panel.tsx'), { export: 'ProfilePanel' });

export const OpenProfile = (props: RoomControls) => {
  const shown = followSource(props.profile.profile, (profile) => profile.shown);
  return (
    <Loading>
      <Show when={shown()}>{(profile) => <ProfilePanel shown={profile()} people={props} view={props.view} />}</Show>
    </Loading>
  );
};
