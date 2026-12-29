import type { PlayerProfile } from '@volt/world';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { followSource } from '../follow-source.ts';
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
  readonly onBrowseRooms: (ownerName: string) => void;
}

export const ProfilePanel = (props: ProfilePanelProps) => {
  const isOwnProfile = followSource(props.people.player, ({ details }) => details?.id === props.shown.accountId);
  return (
    <Panel title="User Profile" onClose={() => props.people.profile.profile.close()}>
      <div class={styles['profile']}>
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
            <span>
              <b>Friends:</b> {props.shown.friendCount}
            </span>
            <ProfileRelationships
              accountId={props.shown.accountId}
              controls={props.people.profile}
              loadPortrait={props.view.loadPortrait}
            />
          </section>
        </div>
        <ProfileNumbers shown={props.shown} onBrowseRooms={() => props.onBrowseRooms(props.shown.name)} />
        <ProfileGroups groups={props.shown.groups} controls={props.people.groups} />
      </div>
    </Panel>
  );
};
