import type { PlayerProfile } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { BlockButton } from '../block-button/block-button.tsx';
import { ButtonRow } from '../button-row/button-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ProfileFacts } from './profile-facts.tsx';
import { ProfileGroups } from './profile-groups.tsx';
import styles from './profile-panel.module.css';
import { RelationshipList } from './relationship-list.tsx';

interface ProfilePanelProps {
  readonly shown: PlayerProfile;
  readonly people: Pick<PeopleControls, 'badges' | 'friends' | 'groups' | 'player' | 'profile' | 'safety'>;
  readonly view: RoomView;
}

export const ProfilePanel = (props: ProfilePanelProps) => {
  const relationships = followSource(props.people.profile.profile, (profile) => profile.relationships);
  const ownId = followSource(props.people.player, ({ details }) => details?.id);
  return (
    <Panel title={props.shown.name} onClose={() => props.people.profile.profile.close()}>
      <div class={styles['profile']}>
        <div class={styles['summary']}>
          <Loading>
            <FigureImage
              avatar={{ figure: props.shown.figure, kind: 'player' }}
              loadFigureImage={props.view.loadFigureImage}
            />
          </Loading>
          <ProfileFacts shown={props.shown} />
        </div>
        <BadgeRow accountId={props.shown.accountId} controls={props.people.badges} />
        <Show when={props.shown.accountId !== ownId()}>
          <ButtonRow>
            <FriendButton
              accountId={props.shown.accountId}
              playerName={props.shown.name}
              isAlreadyAsked={props.shown.hasAskedFriendship}
              controls={props.people.friends}
            />
            <BlockButton
              accountId={props.shown.accountId}
              controls={props.people.safety}
              friends={props.people.friends.friends}
            />
          </ButtonRow>
        </Show>
        <RelationshipList
          relationships={relationships()}
          loadPortrait={props.view.loadPortrait}
          onOpenProfile={props.people.profile.open}
        />
        <ProfileGroups groups={props.shown.groups} controls={props.people.groups} />
      </div>
    </Panel>
  );
};
