import type { PlayerProfile } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { RANKING_LINK } from '../ranking-link.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { BlockButton } from './block-button.tsx';
import { BlockedCover } from './blocked-cover.tsx';
import { ProfileGroups } from './profile-groups.tsx';
import { ProfileIdentity } from './profile-identity.tsx';
import { ProfileNumbers } from './profile-numbers.tsx';
import styles from './profile-panel.module.css';
import { ProfileRelationships } from './profile-relationships.tsx';

interface ProfilePanelProps {
  readonly shown: PlayerProfile;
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
  readonly onBrowseRooms: (query: string) => void;
}

export const ProfilePanel = (props: ProfilePanelProps) => {
  const { friends, links, player, profile, safety } = props.controls;
  const readText = useWindowTexts();
  loadPanelArt('people', 'profile');
  const isOwnProfile = followSource(player, ({ details }) => details?.id === props.shown.accountId);
  const isBlocked = followSource(safety.blockList, ({ blockedIds }) => blockedIds.has(props.shown.accountId));
  return (
    <Panel
      title={readText('extendedprofile.caption')}
      rules={{ place: 'center', dragArea: 'window' }}
      onClose={profile.commands.close}
    >
      <div class={styles['profile']}>
        <div class={styles['person']}>
          <ProfileIdentity shown={props.shown} isOwnProfile={isOwnProfile()} controls={props.controls} />
          <ProfileRelationships
            accountId={props.shown.accountId}
            friendCount={props.shown.friendCount}
            controls={profile}
            onMeetPlayers={friends.commands.meetPlayers}
          />
        </div>
        <ProfileNumbers
          shown={props.shown}
          onBrowseRooms={() => props.onBrowseRooms(`owner:${props.shown.name}`)}
          onOpenRanking={() => links.follow(RANKING_LINK)}
        />
        <ProfileGroups
          groups={props.shown.groups}
          isOwnProfile={isOwnProfile()}
          controls={props.controls}
          onBrowseGroups={() => props.onBrowseRooms('group:')}
        />
        <Show when={!isOwnProfile()}>
          <BlockButton accountId={props.shown.accountId} commands={safety.commands} />
        </Show>
        <Show when={isBlocked()}>
          <BlockedCover accountId={props.shown.accountId} commands={safety.commands} />
        </Show>
      </div>
    </Panel>
  );
};
