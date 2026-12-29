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
import { PushButton } from '../push-button/push-button.tsx';
import { RelationshipList } from '../relationship-list/relationship-list.tsx';
import type { RoomView } from '../room-view.ts';
import { ProfileFacts } from './profile-facts.tsx';
import { ProfileGroups } from './profile-groups.tsx';
import styles from './profile-panel.module.css';

interface ProfilePanelProps {
  readonly shown: PlayerProfile;
  readonly people: Pick<PeopleControls, 'badges' | 'friends' | 'groups' | 'player' | 'profile' | 'safety'>;
  readonly view: RoomView;
  readonly onBrowseRooms: (ownerName: string) => void;
}

export const ProfilePanel = (props: ProfilePanelProps) => {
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
        <ButtonRow>
          <PushButton onPress={() => props.onBrowseRooms(props.shown.name)}>Rooms</PushButton>
          <Show when={props.shown.accountId !== ownId()}>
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
          </Show>
        </ButtonRow>
        <RelationshipList
          accountId={props.shown.accountId}
          controls={props.people.profile}
          loadPortrait={props.view.loadPortrait}
        />
        <ProfileGroups groups={props.shown.groups} controls={props.people.groups} />
      </div>
    </Panel>
  );
};
