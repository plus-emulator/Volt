import type { PlayerProfile } from '@volt/world';
import { For, Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { followSource } from '../follow-source.ts';
import { FriendButton } from '../friend-button/friend-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { RoomView } from '../room-view.ts';
import { ProfileFacts } from './profile-facts.tsx';
import styles from './profile-panel.module.css';
import { RelationshipList } from './relationship-list.tsx';

interface ProfilePanelProps {
  readonly shown: PlayerProfile;
  readonly people: Pick<PeopleControls, 'badges' | 'friends' | 'player' | 'profile'>;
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
          <div>
            <FriendButton
              accountId={props.shown.accountId}
              playerName={props.shown.name}
              isAlreadyAsked={props.shown.hasAskedFriendship}
              controls={props.people.friends}
            />
          </div>
        </Show>
        <RelationshipList
          relationships={relationships()}
          loadPortrait={props.view.loadPortrait}
          onOpenProfile={props.people.profile.open}
        />
        <Show when={props.shown.groups.length > 0}>
          <h3 class={styles['heading']}>Groups</h3>
          <ul class={styles['groups']}>
            <For each={props.shown.groups}>
              {({ isFavourite, name }) => (
                <li>
                  {name}
                  {isFavourite ? ' ★' : ''}
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>
    </Panel>
  );
};
