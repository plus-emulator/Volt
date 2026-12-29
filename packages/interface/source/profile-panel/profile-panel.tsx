import type { PlayerProfile } from '@volt/world';
import { Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ProfileGroups } from './profile-groups.tsx';
import { ProfileIdentity } from './profile-identity.tsx';
import { ProfileNumbers } from './profile-numbers.tsx';
import styles from './profile-panel.module.css';
import { ProfileRelationships } from './profile-relationships.tsx';

interface ProfilePanelProps {
  readonly shown: PlayerProfile;
  readonly people: Pick<PeopleControls, 'badges' | 'friends' | 'groups' | 'player' | 'profile' | 'safety'>;
  readonly view: RoomView;
  readonly onBrowseRooms: (query: string) => void;
  readonly onEnterRoom: (roomId: number) => void;
}

export const ProfilePanel = (props: ProfilePanelProps) => {
  loadPanelArt('people');
  const isOwnProfile = followSource(props.people.player, ({ details }) => details?.id === props.shown.accountId);
  const isBlocked = followSource(props.people.safety.blockList, ({ blockedIds }) =>
    blockedIds.has(props.shown.accountId),
  );
  return (
    <Panel title="User Profile" onClose={() => props.people.profile.profile.close()}>
      <div class={styles['profile']}>
        <Show when={isBlocked()}>
          <p class={styles['blocked']}>
            You blocked this player. They cannot enter your rooms, send you gifts or friend requests, or trade with you.
          </p>
        </Show>
        <div class={styles['person']}>
          <section class={styles['self']}>
            <ProfileIdentity
              shown={props.shown}
              isOwnProfile={isOwnProfile()}
              people={props.people}
              loadFigureImage={props.view.loadFigureImage}
            />
            <div class={styles['badges']}>
              <BadgeRow accountId={props.shown.accountId} controls={props.people.badges} />
            </div>
          </section>
          <section class={styles['others']}>
            <ProfileRelationships
              accountId={props.shown.accountId}
              friendCount={props.shown.friendCount}
              isOwnProfile={isOwnProfile()}
              controls={props.people.profile}
              loadPortrait={props.view.loadPortrait}
              onMeetPlayers={props.people.friends.meetPlayers}
            />
          </section>
        </div>
        <ProfileNumbers shown={props.shown} onBrowseRooms={() => props.onBrowseRooms(`owner:${props.shown.name}`)} />
        <ProfileGroups
          groups={props.shown.groups}
          isOwnProfile={isOwnProfile()}
          controls={props.people.groups}
          onEnterRoom={props.onEnterRoom}
          onBrowseGroups={() => props.onBrowseRooms('group:')}
          onFavouriteChanged={() => props.people.profile.open(props.shown.accountId)}
        />
      </div>
    </Panel>
  );
};
